"use client";
import {useEffect,useState} from "react";
import {idToken} from "@/lib/firebase-auth";
type Row={name:string;address:string;kind:string;interface:string;state:string};
type Report={source:string;capturedAt:string;receivedAt:string;devices?:Row[];warnings?:string[];history?:{stamp:string;count:number}[]};
export default function InventoryPanel({wid,devices,admin,request,reload}:{wid:string;devices:{id:string;name:string}[];admin:boolean;request:<T>(path:string,body:unknown)=>Promise<T>;reload:()=>Promise<void>}) {
  const [code,setCode]=useState(""),[name,setName]=useState(""),[pick,setPick]=useState(""),[reports,setReports]=useState<Report[]>([]),[message,setMessage]=useState(""),[version,setVersion]=useState(0),[busy,setBusy]=useState(false);
  useEffect(()=>{let valid=true;setReports([]);setMessage("");if(!pick)return;
    (async()=>{const auth=await idToken();const res=await fetch("/endpointradar/api/inventory/"+wid+"/"+pick,{headers:{Authorization:"Bearer "+auth},cache:"no-store"});if(!res.ok)throw Error("Could not read collector inventory.");const data=await res.json();if(valid){setReports(data.reports);if(!data.reports.length)setMessage("Waiting for the first inventory report.");}})().catch(e=>{if(valid)setMessage(e.message);});
    return()=>{valid=false;};},[wid,pick,version]);
  return <section className="rounded-xl border border-teal-800 bg-[#101a1e] p-5"><h3 className="font-semibold">Paired desktop collectors</h3>
  {admin && <form className="my-3 flex flex-wrap gap-2" onSubmit={async e=>{e.preventDefault();setBusy(true);setCode("");try{const r=await request<{code:string;deviceId:string}>("/workspaces/"+wid+"/devices",{name,intervalMinutes:15,desktop:true});setCode(r.code);await reload();setPick(r.deviceId);setName("");}catch(e){setMessage(e instanceof Error?e.message:"Enrollment failed.");}finally{setBusy(false);}}}><input className="rounded bg-zinc-900 p-2" required maxLength={100} value={name} onChange={e=>setName(e.target.value)} aria-label="Computer name" placeholder="Office computer name"/><button disabled={busy} className="rounded border border-teal-700 px-3">Create pairing code</button></form>}
  {code && <p className="my-3 break-all text-amber-200">Enter this code in the desktop app within ten minutes. <code>{code}</code></p>}
  <label>Collector <select className="rounded bg-zinc-900 p-2" value={pick} onChange={e=>setPick(e.target.value)}><option value="">Select computer</option>{devices.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
  {pick && <button className="ml-3 underline" onClick={()=>setVersion(x=>x+1)}>Refresh inventory</button>}
  {message && <p role="status">{message}</p>}
  {reports.map(r=><details key={r.source} className="mt-3 border-t border-zinc-700 pt-2"><summary>{r.source} · {r.devices?.length || 0} observations · {new Date(r.capturedAt).toLocaleString()}</summary><p>Received {new Date(r.receivedAt).toLocaleString()}</p>
  {(r.warnings || []).map((w,i)=><p key={i} className="text-amber-200">{w}</p>)}<ul>{(r.devices || []).map((d,i)=><li key={i}>{d.name || "Unnamed"} · {d.kind} · {d.address} · {d.interface} · {d.state}</li>)}</ul>
  <h4 className="mt-2">Daily counts</h4><ul>{(r.history || []).map(h=><li key={h.stamp}>{h.stamp.slice(0,10)} · {h.count}</li>)}</ul></details>)}</section>;
}

