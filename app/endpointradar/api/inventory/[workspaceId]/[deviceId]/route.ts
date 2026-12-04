import { body, digest, HttpError, membership, requirePlan, replyError, requireId, secretMatches, server, token, user } from "@/lib/endpointradar/server";
import { accountRef, entitlement, offers } from "@/lib/endpointradar/account";
import { inventoryReport, sources } from "@/lib/endpointradar/inventory";
type Params={params:Promise<{workspaceId:string;deviceId:string}>};
export const runtime="nodejs";
export async function POST(req:Request,ctx:Params) {
  try {
    const {workspaceId,deviceId}=await ctx.params;
    const base="workspaces/"+requireId(workspaceId),did=requireId(deviceId),{db}=server();
    const credential=(await db.ref("deviceCredentials/"+workspaceId+"/"+did).get()).val();
    if(!credential?.enabled || !secretMatches(token(req),credential.secretHash)) throw new HttpError(401,"Invalid collector credential.");
    const owner=(await db.ref(base+"/billingOwner").get()).val();
    const tier=owner?entitlement((await accountRef(owner).get()).val()):"pro";
    if(!owner){const payer=(await db.ref(base+"/billingUid").get()).val();if(!payer)throw new HttpError(403,"Open this workspace as its paying administrator first.");await requirePlan(payer);}
    if(!tier) throw new HttpError(403,"Managed reporting access has expired.");
    const report=inventoryReport(await body(req)), root=db.ref("inventory/"+workspaceId+"/"+did+"/"+report.source);
    const compact=JSON.stringify(report), stamp=report.capturedAt, hash=digest(compact),day=stamp.slice(0,10),receivedAt=new Date().toISOString();
    // Each source holds one full latest observation and one compact count per reporting day.
    const tx=await root.transaction(current=>{
      const prior=current?.latest;
      if(prior?.stamp===stamp && prior.hash!==hash) return;
      const cutoff=new Date(Date.now()-offers[tier].days*86400000).toISOString().slice(0,10);
      const history:Record<string,{stamp:string;count:number}>={...current?.history};
      for(const key of Object.keys(history)) if(key<cutoff) delete history[key];
      if(!history[day] || history[day].stamp<stamp) history[day]={stamp,count:report.devices.length};
      const latest=prior && prior.stamp>=stamp?prior:{stamp,hash,json:compact,receivedAt};
      return {latest,history};
    });
    if(!tx.committed) throw new HttpError(409,"A different report already has this timestamp.");
    const device=db.ref(base+"/devices/"+did);
    if((await device.child("mode").get()).val()==="inventory"){
      await Promise.all([device.child("lastSeenAt").transaction(old=>!old || old<stamp?stamp:old),db.ref("monitor/"+workspaceId+"/"+did).transaction(row=>{
        if(!row)return null;
        if(!row.enabled || (row.lastSeenAt && row.lastSeenAt>=stamp))return row;
        return {...row,lastSeenAt:stamp,alertMissingSince:null};
      })]);
    }
    return Response.json({ok:true});
  }catch(e){return replyError(e);}
}
export async function GET(req:Request,ctx:Params) {
  try {
    const {workspaceId,deviceId}=await ctx.params, identity=await user(req);
    await membership(workspaceId,identity.uid);
    const {db}=server(),did=requireId(deviceId);
    const owner=(await db.ref("workspaces/"+workspaceId+"/billingOwner").get()).val();
    if(!owner){const payer=(await db.ref("workspaces/"+workspaceId+"/billingUid").get()).val();await requirePlan(payer || identity.uid,req);}
    const result=await Promise.all(sources.map(async source=>{
      const row=(await db.ref("inventory/"+workspaceId+"/"+did+"/"+source).get()).val();
      return row?.latest?{...JSON.parse(row.latest.json),receivedAt:row.latest.receivedAt,history:Object.values(row.history || {})}:null;
    }));
    return Response.json({reports:result.filter(Boolean)});
  }catch(e){return replyError(e);}
}

