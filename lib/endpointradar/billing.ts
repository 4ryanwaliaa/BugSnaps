import { randomUUID } from "node:crypto";
import { type Account, accountRef, accountView, type Provider, type Subscription, type Tier } from "./account";
import { cancelRemote, createSubscription, providerReady, validateCatalog, verifySubscription } from "./providers";
import { digest, HttpError, server } from "./server";
const finalStates=["cancelled","expired","completed"];
export async function billingStatus(key:string) {
  const a:Account|null=(await accountRef(key).get()).val();
  return {...accountView(a),checkout:{paypal:{pro:providerReady("paypal","pro"),business:providerReady("paypal","business")},razorpay:{pro:providerReady("razorpay","pro"),business:providerReady("razorpay","business")}}};
}
export async function beginCheckout(key:string,provider:Provider,tier:Tier) {
  if(!providerReady(provider,tier)) throw new HttpError(503,"Checkout is awaiting provider validation.");
  const ref=accountRef(key), existing:Subscription|undefined=(await ref.child("subscription").get()).val();
  if(existing && existing.provider===provider && existing.tier===tier && existing.state==="pending" && existing.approval) return {approval:existing.approval};
  await validateCatalog(provider,tier);
  const operation=randomUUID(),s:Subscription={provider,tier,id:"",operation,state:"creating",updated:Date.now(),expires:0};
  const lock=await ref.child("subscription").transaction((old:Subscription|null)=>old && (!finalStates.includes(old.state) || old.expires>Date.now())?undefined:s);
  if(!lock.committed)throw new HttpError(409,"An existing checkout or subscription needs review first.");
  // Leave ambiguous provider failures reserved. Repeating creation could start two subscriptions.
  const result=await createSubscription(key,s);
  const record={...s,...result,state:"pending"};
  await server().db.ref().update({["accounts/"+key+"/subscription"]:record,["subscriptionOwners/"+digest(provider+":"+result.id)]:key});
  return {approval:result.approval};
}
export async function reconcile(key:string) {
  const ref=accountRef(key).child("subscription");
  const old:Subscription|null=(await ref.get()).val();if(!old?.id)return;
  const current=await verifySubscription(key,old);
  await ref.transaction((s:Subscription|null)=>{
    if(s===null)return null;
    if(s.id!==old.id || s.operation!==old.operation || s.updated!==old.updated)return;
    const state=(s.state==="ending" && current.state==="active")?"ending":current.state;
    return {...s,...current,state,updated:Math.max(Date.now(),old.updated+1)};
  });
}
export async function cancelSubscription(key:string) {
  const ref=accountRef(key).child("subscription"),old:Subscription|null=(await ref.get()).val();
  if(!old?.id || finalStates.includes(old.state) || old.state==="ending")throw new HttpError(409,"No cancellable subscription.");
  await cancelRemote(old);
  await ref.transaction((s:Subscription|null)=>s===null?null:s.id===old.id?{...s,state:s.expires>Date.now()?"ending":"cancelled",updated:Date.now()}:undefined);
}

