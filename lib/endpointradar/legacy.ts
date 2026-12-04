import {HttpError,server} from "./server";
export async function legacyMembership(uid:string,request:Request) {
  if(await server().entitled(uid))return {current:true,trialUsed:true};
  const origin=process.env.MYPENTEST_ENGINE_URL;
  if(!origin) {
    if(process.env.NODE_ENV!=="production" && process.env.ENDPOINTRADAR_ALLOW_EMULATOR==="true")return {current:false,trialUsed:false};
    throw new HttpError(503,"Existing subscription status is unavailable.");
  }
  const response=await fetch(new URL("/api/tools/endpointradar/subscription",origin),{headers:{authorization:request.headers.get("authorization") || "","X-Scanner-UI":"1"},cache:"no-store",signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new HttpError(503,"Could not verify the existing BugSnaps subscription.");
  const r=await response.json();
  if(typeof r.trial_eligible!=="boolean" || !["none","pending","trialing","active","past_due","canceled"].includes(r.status))throw new HttpError(503,"Existing billing status is incomplete.");
  return {current:r.access===true || ["pending","trialing","active","past_due"].includes(r.status),trialUsed:!r.trial_eligible};
}
