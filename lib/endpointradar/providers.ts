import { HttpError } from "./server";
import { offers, type Provider, type Subscription, type Tier } from "./account";

const env=(k:string)=>process.env["ENDPOINTRADAR_"+k];
const paypalBase=()=>env("PAYPAL_MODE")==="live"?"https://api-m.paypal.com":"https://api-m.sandbox.paypal.com";
const basic=(a?:string,b?:string)=>"Basic "+Buffer.from(a+":"+b).toString("base64");
const planId=(provider:Provider,tier:Tier)=>env(provider.toUpperCase()+"_"+tier.toUpperCase()+"_PLAN_ID");
export function providerReady(provider:Provider,tier:Tier) {
  if(env("CHECKOUT_ENABLED")!=="true" || !planId(provider,tier)) return false;
  return provider==="paypal"?Boolean(["sandbox","live"].includes(env("PAYPAL_MODE") || "") && env("PAYPAL_CLIENT_ID") && env("PAYPAL_SECRET") && env("PAYPAL_WEBHOOK_ID")):
    Boolean(env("RAZORPAY_KEY_ID") && env("RAZORPAY_SECRET") && env("RAZORPAY_WEBHOOK_SECRET"));
}
async function remote(url:string, options:RequestInit={}) {
  const response=await fetch(url,{...options,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!response.ok) throw new HttpError(502,"Payment provider could not complete the request. Refresh billing before retrying.");
  if(response.status===204)return {};
  const text=await response.text();return text?JSON.parse(text):{};
}
async function api(provider:Provider,path:string,data?:object,requestId?:string) {
  let origin,authorization;
  if(provider==="razorpay") {origin="https://api.razorpay.com";authorization=basic(env("RAZORPAY_KEY_ID"),env("RAZORPAY_SECRET"));}
  else {origin=paypalBase();const token=await remote(origin+"/v1/oauth2/token",{method:"POST",headers:{Authorization:basic(env("PAYPAL_CLIENT_ID"),env("PAYPAL_SECRET")),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});authorization="Bearer "+token.access_token;}
  return remote(origin+path,{method:data?"POST":"GET",headers:{Authorization:authorization,"Content-Type":"application/json",...(requestId && provider==="paypal"?{"PayPal-Request-Id":requestId}:{})},...(data?{body:JSON.stringify(data)}:{})});
}
export async function validateCatalog(provider:Provider,tier:Tier) {
  const id=planId(provider,tier);
  if(!id)throw new HttpError(503,"Plan is not configured.");
  const plan=await api(provider,(provider==="paypal"?"/v1/billing/plans/":"/v1/plans/")+encodeURIComponent(id));
  let matches=false;
  if(provider==="razorpay") matches=plan.id===id && plan.period==="monthly" && plan.interval===1 && plan.item?.amount===offers[tier].inr && plan.item?.currency==="INR";
  else {
    const cycles=plan.billing_cycles || [],cycle=cycles[0],cost=cycle?.pricing_scheme?.fixed_price,setup=plan.payment_preferences?.setup_fee;
    matches=plan.id===id && plan.status==="ACTIVE" && cycles.length===1 && cycle.tenure_type==="REGULAR" && cycle.total_cycles===0 &&
      cycle.frequency?.interval_unit==="MONTH" && cycle.frequency.interval_count===1 && cost?.currency_code==="USD" && Number(cost.value).toFixed(2)===(offers[tier].usd/100).toFixed(2) && !Number(setup?.value || 0) && !Number(plan.taxes?.percentage || 0);
  }
  if(!matches)throw new HttpError(503,"Provider plan terms differ from the EndpointRadar catalog.");
}
export async function createSubscription(owner:string,s:Subscription) {
  const {provider,tier,operation}=s, plan_id=planId(provider,tier);
  const result=provider==="paypal"?await api(provider,"/v1/billing/subscriptions",{plan_id,custom_id:owner,quantity:"1",application_context:{brand_name:"BugSnaps",user_action:"SUBSCRIBE_NOW",return_url:"https://bugsnaps.in/endpointradar/managed",cancel_url:"https://bugsnaps.in/endpointradar/managed"}},operation):
    await api(provider,"/v1/subscriptions",{plan_id,quantity:1,total_count:120,customer_notify:1,expire_by:Math.floor(Date.now()/1000)+86400,notes:{owner,operation}});
  const approve=provider==="paypal"?result.links?.find((l:{rel:string})=>l.rel==="approve")?.href:result.short_url;
  if(typeof result.id!=="string" || !/^[A-Za-z0-9_-]{6,80}$/.test(result.id) || typeof approve!=="string")throw new HttpError(502,"Provider returned an incomplete subscription.");
  const url=new URL(approve),allowed=provider==="paypal"?["www.paypal.com","www.sandbox.paypal.com"]:["rzp.io","rzp.io","rzp.co","rzp.io.in","rzp.id","razorpay.com","api.razorpay.com"];
  if(url.protocol!=="https:" || !allowed.includes(url.hostname) || url.username || url.password)throw new HttpError(502,"Unexpected provider approval address.");
  return {id:result.id,approval:url.href};
}
export async function verifySubscription(owner:string,s:Subscription) {
  const provider=s.provider, path=provider==="paypal"?"/v1/billing/subscriptions/":"/v1/subscriptions/";
  const r=await api(provider,path+encodeURIComponent(s.id));
  if(r.id!==s.id || r.plan_id!==planId(provider,s.tier) || (provider==="paypal"?r.custom_id:r.notes?.owner)!==owner)throw new HttpError(409,"Subscription ownership or plan could not be verified.");
  let expires=s.expires, state="pending";
  if(provider==="paypal") {
    if(r.plan_overridden===true || Number(r.quantity || 1)!==1)throw new HttpError(409,"Subscription terms were changed.");
    const end=Date.parse(r.billing_info?.next_billing_time),last=Date.parse(r.billing_info?.last_payment?.time),amount=r.billing_info?.last_payment?.amount;
    if(r.status==="ACTIVE" && last<=Date.now() && end>last && end-last<=32*86400000 && end>Date.now() && amount?.currency_code==="USD" && Math.round(Number(amount.value)*100)===offers[s.tier].usd) {expires=end;state="active";}
    else if(["CANCELLED","EXPIRED","SUSPENDED"].includes(r.status)) state=r.status.toLowerCase();
  }else {
    const end=Number(r.current_end)*1000, start=Number(r.current_start)*1000;
    if(r.quantity!==1 || r.offer_id || r.has_scheduled_changes)throw new HttpError(409,"Subscription terms were changed.");
    if(["active","cancelled","completed"].includes(r.status) && r.paid_count>0 && start<=Date.now() && end>start && end-start<=32*86400000 && end>Date.now()){
      const invoices=await api(provider,"/v1/invoices?subscription_id="+encodeURIComponent(s.id)+"&from="+Math.floor((start-86400000)/1000)+"&count=100");
      const paid=invoices.items?.some((i:Record<string,unknown>)=>i.subscription_id===s.id && i.status==="paid" && i.currency==="INR" && i.amount_paid===offers[s.tier].inr && Number(i.paid_at)*1000>=start-86400000);
      if(paid){expires=end;state="active";}
    }
    if(["cancelled","completed","expired","halted","paused"].includes(r.status))state=r.status;
    if(r.status==="active" && r.end_at && Number(r.end_at)===Number(r.current_end))state="ending";
  }
  return {state,expires};
}
export async function cancelRemote(s:Subscription) {
  if(s.provider==="paypal")return api("paypal","/v1/billing/subscriptions/"+encodeURIComponent(s.id)+"/cancel",{reason:"Cancelled by the workspace account owner."});
  return api("razorpay","/v1/subscriptions/"+encodeURIComponent(s.id)+"/cancel",{cancel_at_cycle_end:s.expires>Date.now()?1:0});
}
export async function verifyPaypalWebhook(headers:Headers,event:object) {
  const args={auth_algo:headers.get("paypal-auth-algo"),cert_url:headers.get("paypal-cert-url"),transmission_id:headers.get("paypal-transmission-id"),transmission_sig:headers.get("paypal-transmission-sig"),transmission_time:headers.get("paypal-transmission-time"),webhook_id:env("PAYPAL_WEBHOOK_ID"),webhook_event:event};
  if(Object.values(args).some(x=>!x))return false;
  return (await api("paypal","/v1/notifications/verify-webhook-signature",args)).verification_status==="SUCCESS";
}

