import { openPairing } from "@/lib/endpointradar/pairing";
import { body, digest, HttpError, replyError, server, validId } from "@/lib/endpointradar/server";
export const runtime="nodejs";
export async function POST(request:Request) {
  try {
    const {code}=await body(request,512);
    if(typeof code!=="string" || !/^[a-f0-9]{32}$/.test(code)) throw new HttpError(400,"Invalid pairing code.");
    const {db}=server(), ref=db.ref("pairCodes/"+digest(code));
    const record=(await ref.get()).val();
    if(!record || !validId(record.wid) || !validId(record.did) || record.expires<Date.now()) throw new HttpError(404,"Pairing code expired or unavailable.");
    const claimed=await ref.transaction(current=>current===null?null:current.expires>Date.now() && !current.claimed ? {...current,claimed:true} : undefined);
    if(!claimed.committed || !claimed.snapshot.val()?.claimed) throw new HttpError(409,"Pairing code already used.");
    const key=openPairing(code,record.envelope);
    const credential=(await db.ref("deviceCredentials/"+record.wid+"/"+record.did).get()).val();
    if(!credential?.enabled || credential.secretHash!==digest(key)) throw new HttpError(403,"Enrollment revoked.");
    await ref.remove();
    return Response.json({workspaceId:record.wid,deviceId:record.did,secret:key},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return replyError(e);}
}

