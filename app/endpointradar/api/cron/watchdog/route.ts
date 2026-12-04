import { timingSafeEqual } from "node:crypto";
import { server, replyError, validId } from "@/lib/endpointradar/server";
import { markMissing } from "@/lib/endpointradar/watchdog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const expected = Buffer.from(`Bearer ${secret || ""}`);
  const provided = Buffer.from(request.headers.get("authorization") || "");
  if (!secret || secret.length < 16 || provided.length !== expected.length || !timingSafeEqual(provided, expected)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { db } = server();
    const cursorRef=db.ref("watchdogCursor");
    const original=(await cursorRef.get()).val() || {};
    let wid=original.workspace || "", did=original.device || "", checked=0;
    const started=Date.now();
    while(Date.now()-started<35000) {
      if (!wid || did==="done") {
        const list=db.ref("workspaceSlots").orderByKey();
        const ids=Object.keys((await (wid?list.startAfter(wid):list).limitToFirst(1).get()).val() || {});
        if(!ids.length){wid="";did="";break;}
        wid=ids[0];did="";
      }
      if(!validId(wid)){did="done";continue;}
      const list=db.ref("watchdogDevices/"+wid).orderByKey();
      const page=(await (did?list.startAfter(did):list).limitToFirst(16).get()).val() || {};
      const ids=Object.keys(page).sort();
      await Promise.all(ids.filter(id=>validId(id) && page[id]===true).map(id=>db.ref("monitor/"+wid+"/"+id).transaction(current=>markMissing(current,started))));
      checked+=ids.length;
      did=ids.length===16?ids[15]:"done";
    }
    await cursorRef.transaction(current=>((current?.workspace || "")===(original.workspace || "") && (current?.device || "")===(original.device || ""))?{workspace:wid,device:did}:undefined);
    return Response.json({checked,complete:!wid});
  } catch (e) { return replyError(e); }
}
