import { HttpError } from "./server";
export const sources = ["neighbors","router","bluetooth"] as const;
type Source = typeof sources[number];
function short(v:unknown,max:number) {
  if(typeof v!=="string" || v.length>max) throw new HttpError(400,"Invalid inventory text.");
  return v;
}
export function inventoryReport(input:Record<string,unknown>,now=Date.now()) {
  const source=input.source as Source, stamp=Date.parse(String(input.capturedAt));
  if(!sources.includes(source) || !Number.isFinite(stamp) || stamp>now+60000 || stamp<now-7*86400000) throw new HttpError(400,"Invalid source or capture time.");
  if(!Array.isArray(input.devices) || input.devices.length>500 || !Array.isArray(input.warnings) || input.warnings.length>12) throw new HttpError(400,"Invalid inventory size.");
  const devices=input.devices.map(d=>{
    if(!d || typeof d!=="object" || Array.isArray(d)) throw new HttpError(400,"Invalid inventory entry.");
    return {name:short(d.name,128),address:short(d.address,128),kind:short(d.kind,32),interface:short(d.interface,128),state:short(d.state,128)};
  });
  return {source,capturedAt:new Date(stamp).toISOString(),devices,warnings:input.warnings.map(w=>short(w,300))};
}

