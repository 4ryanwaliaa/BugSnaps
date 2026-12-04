const assert = require("node:assert/strict");
const { randomBytes, createHash } = require("node:crypto");
const hash = value => createHash("sha256").update(value).digest("hex");
const id = () => randomBytes(18).toString("hex");

// This fixture uses only the Firebase and HTTP emulators in the managed test.
module.exports = async function checkCapacity({ db, account, call, suffix }) {
  assert.equal(process.env.FIREBASE_DATABASE_EMULATOR_HOST, "127.0.0.1:19100");
  const root = db.ref("endpointRadar");
  const computers = [];
  const stamp = new Date().toISOString();
  for (const [index, limit] of [25, 250, 250].entries()) {
    const user = await account("capacity" + index + suffix + "@example.com");
    const owner = hash(user.uid);
    const tier = limit === 25 ? "pro" : "business";
    await root.child("accounts/" + owner + "/subscription").set({tier, expires: Date.now() + 86400000, state:"active"});
    const offices = [];
    for (const name of ["North", "South"]) {
      const response = await call("/service/workspaces", user.token, "POST", {name});
      assert.equal(response.status, 201, JSON.stringify(response));
      offices.push(response.body.workspace.id);
    }
    const updates = {};
    for (let n = 0; n < limit - 1; n++) {
      const wid = offices[n % offices.length], did = id(), secret = randomBytes(32).toString("hex");
      updates["accounts/" + owner + "/seats/" + did] = wid;
      updates["workspaces/" + wid + "/devices/" + did] = {name:"Synthetic computer " + n,mode:"inventory",enabled:true};
      updates["workspaces/" + wid + "/deviceSlots/" + did] = true;
      updates["deviceCredentials/" + wid + "/" + did] = {enabled:true,secretHash:hash(secret)};
      updates["monitor/" + wid + "/" + did] = {enabled:true,intervalMinutes:15,createdAt:stamp};
      computers.push({wid,did,secret});
    }
    await root.update(updates);
    const enrollments = await Promise.all(offices.map(wid => call("/service/workspaces/" + wid + "/devices", user.token, "POST", {name:"Final seat",intervalMinutes:15})));
    assert.deepEqual(enrollments.map(r=>r.status).sort(),[201,403],JSON.stringify(enrollments.map(r=>({status:r.status,error:r.body.error}))));
    const winner = enrollments.findIndex(r=>r.status===201);
    computers.push({wid:offices[winner],did:enrollments[winner].body.deviceId,secret:enrollments[winner].body.secret});
    assert.equal((await root.child("accounts/" + owner + "/seats").get()).numChildren(),limit);
    console.log("Verified company " + (index+1) + " enrollment boundary at " + limit + " seats.");
  }
  // Interleave both companies' reports. Bound simultaneous requests to keep the test repeatable.
  computers.sort((a,b)=>a.did.localeCompare(b.did));
  const start = Date.now();
  const report = {source:"neighbors",capturedAt:stamp,devices:[{name:"Lab computer",address:"192.0.2.1",kind:"laptop",interface:"Lab",state:"cached"}],warnings:[]};
  for(let i=0;i<computers.length;i+=16) {
    await Promise.all(computers.slice(i,i+16).map(async c=>{
      const response=await call("/inventory/"+c.wid+"/"+c.did,c.secret,"POST",report);
      assert.equal(response.status,200,JSON.stringify(response));
    }));
  }
  console.log("PASS 25-seat Pro and two 250-seat companies, pooled enrollment races and " + computers.length + " accepted reports in " + ((Date.now()-start)/1000).toFixed(1) + " s (16 concurrent requests, local emulator).");
};
