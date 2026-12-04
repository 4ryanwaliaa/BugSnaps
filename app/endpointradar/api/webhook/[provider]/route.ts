import {createHmac,timingSafeEqual} from "node:crypto";
import {reconcile} from "@/lib/endpointradar/billing";
import {verifyPaypalWebhook} from "@/lib/endpointradar/providers";
import {body,digest,HttpError,server,replyError} from "@/lib/endpointradar/server";
export const runtime="nodejs";
export async function POST(req:Request,ctx:{params:Promise<{provider:string}>}){
  try {
    const {provider}=await ctx.params;let id:unknown;
    if(provider==="razorpay"){
      const key=process.env.ENDPOINTRADAR_RAZORPAY_WEBHOOK_SECRET, sig=req.headers.get("x-razorpay-signature") || "";
      if(!key || !/^[a-f0-9]{64}$/.test(sig))throw new HttpError(403,"Invalid signature.");
      const reader=req.body?.getReader();if(!reader)throw new HttpError(400,"Empty webhook.");
      const chunks=[];let length=0;
      while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>131072){await reader.cancel();throw new HttpError(413,"Webhook too large.");}chunks.push(value);}
      const bytes=Buffer.concat(chunks);
      if(!timingSafeEqual(createHmac("sha256",key).update(bytes).digest(),Buffer.from(sig,"hex")))throw new HttpError(403,"Invalid signature.");
      const e=JSON.parse(bytes.toString("utf8"));id=e.payload?.subscription?.entity?.id || e.payload?.invoice?.entity?.subscription_id;
    }else if(provider==="paypal"){
      const e=await body(req);
      if(!await verifyPaypalWebhook(req.headers,e))throw new HttpError(403,"Invalid signature.");
      const r=e.resource as Record<string,unknown>|undefined;
      id=String(e.event_type).startsWith("BILLING.SUBSCRIPTION.")?r?.id:r?.billing_agreement_id;
    }else throw new HttpError(404,"Unknown provider.");
    if(typeof id==="string" && /^[A-Za-z0-9_-]{6,80}$/.test(id)){
      const owner=(await server().db.ref("subscriptionOwners/"+digest(provider+":"+id)).get()).val();
      if(owner)await reconcile(owner);
    }
    return Response.json({ok:true});
  }catch(e){return replyError(e);}
}

