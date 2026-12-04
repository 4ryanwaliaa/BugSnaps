import { HttpError, server } from "./server";

export const offers = {
  pro: { seats: 25, days: 30, usd: 999, inr: 79900 },
  business: { seats: 250, days: 90, usd: 5900, inr: 499900 }
} as const;
export type Tier = keyof typeof offers;
export type Provider = "paypal" | "razorpay";
export type Subscription = {
  provider: Provider; tier: Tier; id: string; state: string; expires: number;
  approval?: string; operation: string; updated: number;
};
export type Account = {
  trialEnd?: number; subscription?: Subscription; seats?: Record<string,string>;
  bundleProUntil?: number;
};
export const accountRef = (key: string) => server().db.ref("accounts/"+key);
export function entitlement(a: Account | null, now=Date.now()) {
  const paid = a?.subscription;
  if (paid && paid.expires > now && (paid.tier === "pro" || paid.tier === "business")) return paid.tier;
  if (Math.max(a?.bundleProUntil || 0,a?.trialEnd || 0)>now) return "pro";
  return null;
}
export function accountView(a: Account | null) {
  const tier=entitlement(a), s=a?.subscription;
  return {tier:tier || "community", used:Object.keys(a?.seats || {}).length, limit:tier?offers[tier].seats:0,
    trialEnd:a?.trialEnd || null, bundleProUntil:a?.bundleProUntil || null, trialAvailable:!a?.trialEnd && !tier,
    subscription:s?{tier:s.tier,provider:s.provider,state:s.state,expires:s.expires,approval:s.state==="pending"?s.approval:null}:null};
}
export async function startTrial(key:string) {
  const ref=accountRef(key);
  const tx=await ref.transaction((a:Account|null)=> {
    if (a?.trialEnd || entitlement(a)) return;
    return {...a,trialEnd:Date.now()+7*86400000};
  }, undefined, false);
  if(!tx.committed) throw new HttpError(409,"A trial or paid plan already exists for this account.");
  return accountView(tx.snapshot.val());
}
export async function reserveSeat(owner:string,wid:string,did:string) {
  const ref=accountRef(owner);
  await ref.get();
  const tx=await ref.transaction((a:Account|null)=>{
    if (!a) return null;
    const tier=entitlement(a);
    if (!tier || Object.keys(a.seats || {}).length>=offers[tier].seats) return;
    return {...a,seats:{...a.seats,[did]:wid}};
  }, undefined, false);
  if(!tx.committed || tx.snapshot.val()?.seats?.[did]!==wid) throw new HttpError(403,"Start a Pro trial or check the reporting-computer limit for this account.");
}

