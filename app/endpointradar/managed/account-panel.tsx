"use client";
import {ToolSubscriptionPanel} from "@/components/pricing/tool-subscription-panel";
import type {Region} from "@/lib/plans";
import { useEffect,useState } from "react";
type Provider="paypal"|"razorpay";
type Tier="pro"|"business";
type View={legacy:boolean;tier:string;used:number;limit:number;trialEnd:number|null;trialAvailable:boolean;subscription:{state:string;provider:Provider;tier:Tier;expires:number;approval?:string}|null;checkout:Record<Provider,Record<Tier,boolean>>};
type Request=<T>(path:string,data?:unknown)=>Promise<T>;
export default function AccountPanel({request,region}:{request:Request;region:Region}) {
  const [data,setData]=useState<View|null>(null),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const [provider,setProvider]=useState<Provider>("razorpay"),[tier,setTier]=useState<Tier>("pro");
  useEffect(()=>{let valid=true;request<View>("/billing").then(v=>{if(valid)setData(v);}).catch(e=>{if(valid)setMessage(e.message);});return()=>{valid=false;};},[request]);
  async function run(op:string) {
    setBusy(true);setMessage("");
    try{
      if(op==="checkout"){const {approval}=await request<{approval:string}>("/billing/checkout",{tier,provider});window.location.assign(approval);return;}
      await request("/billing/"+op,{});setData(await request<View>("/billing"));
    }catch(e){setMessage(e instanceof Error?e.message:"Billing unavailable.");}finally{setBusy(false);}
  }
  const button="rounded-md border border-zinc-600 px-3 py-2 text-sm disabled:opacity-50";
  if(data?.legacy || (data?.tier==="community" && !data.subscription && !Object.values(data.checkout).some(p=>p.pro || p.business) && process.env.NODE_ENV==="production"))return <ToolSubscriptionPanel product="endpointradar" region={region} />;
  return <section className="rounded-xl border border-teal-700/50 bg-[#101a1e] p-5"><h2 className="text-lg font-semibold">Account and billing</h2>
    {data && <><p className="mt-2 capitalize">{data.tier} · {data.used} of {data.limit} reporting computers enrolled</p>
    {data.trialEnd && <p>Trial ends {new Date(data.trialEnd).toLocaleString()}</p>}
    {data.subscription && <p>Subscription {data.subscription.state}{data.subscription.expires>0?" · Access through "+new Date(data.subscription.expires).toLocaleDateString():""}</p>}
    <div className="mt-3 flex flex-wrap items-center gap-2">
    {data.trialAvailable && <button className={button} disabled={busy} onClick={()=>run("trial")}>Start seven-day Pro trial</button>}
    <label>Plan <select value={tier} onChange={e=>setTier(e.target.value as Tier)} className="bg-zinc-900 p-1"><option value="pro">Pro</option><option value="business">Business</option></select></label>
    <label>Currency <select value={provider} onChange={e=>setProvider(e.target.value as Provider)} className="bg-zinc-900 p-1"><option value="razorpay">INR · Razorpay</option><option value="paypal">USD · PayPal</option></select></label>
    <button className={button} disabled={busy || !data.checkout[provider][tier]} onClick={()=>run("checkout")}>{data.checkout[provider][tier]?"Continue to checkout":"Checkout pending launch"}</button>
    {data.subscription && <><button className={button} disabled={busy} onClick={()=>run("refresh")}>Refresh payment status</button>
    {["active","pending"].includes(data.subscription.state) && <button className={button} disabled={busy} onClick={()=>{if(window.confirm("Cancel this subscription? Paid access runs through the verified end of the current period."))run("cancel");}}>Cancel subscription</button>}</>}
    </div></>}{message && <p className="mt-2 text-amber-200" role="status">{message}</p>}</section>;
}

