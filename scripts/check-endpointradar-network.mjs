import assert from "node:assert/strict";
import fs from "node:fs";
import {readClientList} from "../public/endpointradar-console/inventory.mjs";
import {summarizeCapture} from "../public/endpointradar-console/capture.mjs";
const examples=new URL("../public/downloads/endpointradar/examples/",import.meta.url);
const fixture=name=>fs.readFileSync(new URL(name,examples));
const devices=readClientList(fixture("wifi-clients.csv").toString());
assert.deepEqual(devices.map(d=>d.kind),["laptop","phone","unknown"]);
assert.equal(readClientList('mac,name\r\n02:01:02:03:04:05,"Mo, Studio"\r\n')[0].name,"Mo, Studio");
assert.equal(readClientList("mac,ip\n").length,0);
assert.throws(()=>readClientList("name,mac\nphone,invalid"));
assert.throws(()=>readClientList('mac,name\naa,"incomplete'));
assert.throws(()=>readClientList("mac,mac\naa,bb"));
const buffers=["two-packets.pcap","two-packets.pcapng"].map(n=>Uint8Array.from(fixture(n)).buffer);
for(const buffer of buffers) {
  const r=summarizeCapture(buffer);
  assert.equal(r.packets,2);assert.equal(r.bytes,120);assert.deepEqual(r.protocols,[["UDP",2]]);assert.equal(r.peers.length,1);
  assert.throws(()=>summarizeCapture(buffer.slice(0,-1)));
}
const bad=buffers[1].slice(0);new DataView(bad).setUint32(4,0,true);
assert.throws(()=>summarizeCapture(bad));
console.log("PASS CSV quoting, source types, invalid records, PCAP and PCAPNG totals, malformed captures.");

