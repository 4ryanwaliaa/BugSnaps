import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
const key=(code:string)=>createHash("sha256").update("pair-envelope-v1:"+code).digest();
export function issuePairing(secret:string) {
  const code=randomBytes(16).toString("hex"),iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key(code),iv);
  const bytes=Buffer.concat([cipher.update(secret,"utf8"),cipher.final()]);
  return {code,envelope:Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString("base64url")};
}
export function openPairing(code:string,envelope:string) {
  const bytes=Buffer.from(envelope,"base64url"),cipher=createDecipheriv("aes-256-gcm",key(code),bytes.subarray(0,12));
  cipher.setAuthTag(bytes.subarray(12,28));return Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString("utf8");
}

