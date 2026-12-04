const assert=require("node:assert/strict");
const fs=require("node:fs"),ts=require("typescript"),vm=require("node:vm");
let route;
const env={ENDPOINTRADAR_PAYPAL_PRO_PLAN_ID:"P-TEST",ENDPOINTRADAR_RAZORPAY_BUSINESS_PLAN_ID:"plan_test"};
class HttpError extends Error {constructor(status,message){super(message);this.status=status;}}
function load(file,requires){
  const code=ts.transpileModule(fs.readFileSync("lib/endpointradar/"+file+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const mod={exports:{}};vm.runInNewContext(code,{exports:mod.exports,module:mod,require:k=>requires[k],process:{env},Buffer,URL,Date,AbortSignal,
    fetch:async(url,options)=>({ok:true,status:200,text:async()=>JSON.stringify(url.endsWith("oauth2/token")?{access_token:"example"}:route(url,options))})});
  return mod.exports;
}
const account=load("account",{"./server":{HttpError}});
const p=load("providers",{"./server":{HttpError},"./account":account});
(async()=>{
 const now=Date.now(),owner="owner",end=now+28*86400000;
 assert.equal(account.entitlement({trialEnd:now-1},now),null);
 assert.equal(account.entitlement({bundleProUntil:end},now),"pro");
 const pp={provider:"paypal",tier:"pro",id:"I-TEST",expires:0},rp={provider:"razorpay",tier:"business",id:"sub_test",expires:0};
 const valid={id:pp.id,plan_id:"P-TEST",custom_id:owner,status:"ACTIVE",billing_info:{next_billing_time:new Date(end).toISOString(),last_payment:{time:new Date(now-1000).toISOString(),amount:{currency_code:"USD",value:"9.99"}}}};
 route=()=>valid;assert.equal((await p.verifySubscription(owner,pp)).expires,end);
 await assert.rejects(()=>p.verifySubscription("different",pp),/ownership/);
 route=()=>({...valid,plan_overridden:true});await assert.rejects(()=>p.verifySubscription(owner,pp),/terms/);
 route=()=>({...valid,billing_info:{...valid.billing_info,last_payment:{...valid.billing_info.last_payment,amount:{currency_code:"USD",value:"0.99"}}}});assert.equal((await p.verifySubscription(owner,pp)).expires,0);
 const active={id:rp.id,plan_id:"plan_test",notes:{owner},quantity:1,paid_count:1,status:"active",current_start:Math.floor(now/1000),current_end:Math.floor(end/1000)};
 const invoice={subscription_id:rp.id,status:"paid",currency:"INR",amount_paid:499900,paid_at:active.current_start};
 route=url=>url.includes("/invoices")?{items:[invoice]}:active;assert.equal((await p.verifySubscription(owner,rp)).expires,active.current_end*1000);
 route=url=>url.includes("/invoices")?{items:[]}:active;assert.equal((await p.verifySubscription(owner,rp)).expires,0);
 assert.equal(p.providerReady("paypal","pro"),false);
 console.log("PASS expiry, verified ownership, amount, currency, plan override and invoice evidence.");
})().catch(e=>{console.error(e);process.exitCode=1;});

