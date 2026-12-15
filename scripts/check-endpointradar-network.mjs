import assert from "node:assert/strict";
import fs from "node:fs";
import {readClientList, compareClients} from "../public/endpointradar-console/inventory.mjs";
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
const cached=readClientList('"IPAddress","LinkLayerAddress","InterfaceAlias","State"\r\n"192.0.2.12","02-00-00-00-00-10","Wi-Fi","Stale"');
assert.equal(cached[0].state,"Stale");
assert.equal(cached[0].interface,"Wi-Fi");
const pasted=readClientList("Device Name\tIP Address\tMAC Address\nCamera\t192.0.2.11\t02:00:00:00:00:11");
assert.equal(pasted[0].name,"Camera");
const changes=compareClients([...cached,...pasted,devices[1]],devices);
assert.deepEqual(changes.map(c=>c.change),["Changed","Added","Same","Missing"]);
assert.equal(changes[0].old.ip,"192.0.2.10");
assert.equal(readClientList("ip\n2001:db8::1").length,1);
assert.throws(()=>readClientList("ip\n192.0.2.999"));
assert.throws(()=>readClientList("ip\nnot-an-ip"));
assert.throws(()=>readClientList("ip\n"+"192.0.2.2\n".repeat(10001)));
assert.equal(readClientList("ip\n192.0.2.1\n192.0.2.1").length,1);
const buffers=["two-packets.pcap","two-packets.pcapng"].map(n=>Uint8Array.from(fixture(n)).buffer);
for(const buffer of buffers) {
  const r=summarizeCapture(buffer);
  assert.equal(r.packets,2);assert.equal(r.bytes,120);assert.deepEqual(r.protocols,[["UDP",2]]);assert.equal(r.peers.length,1);
  assert.throws(()=>summarizeCapture(buffer.slice(0,-1)));
}
const bad=buffers[1].slice(0);new DataView(bad).setUint32(4,0,true);
assert.throws(()=>summarizeCapture(bad));
console.log("PASS CSV quoting, source types, invalid records, PCAP and PCAPNG totals, malformed captures.");

