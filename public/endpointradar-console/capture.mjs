const MAX_PACKETS = 500000;
const MAX_PEERS = 8192;

function ipv6(view, offset) {
  return Array.from({length: 8}, (_, i) => view.getUint16(offset + 2 * i).toString(16)).join(":");
}
function decode(view, start, end, link) {
  let protocol;
  if (link === 1 && end - start >= 14) {
    protocol = view.getUint16(start + 12);
    start += 14;
    while ((protocol === 0x8100 || protocol === 0x88a8) && start + 4 <= end) {
      protocol = view.getUint16(start + 2);
      start += 4;
    }
  } else if (link === 101 && start < end) {
    protocol = (view.getUint8(start) >>> 4) === 6 ? 0x86dd : 0x0800;
  }
  if (protocol === 0x0806) return { label: "ARP" };
  let src, dst, transport;
  if (protocol === 0x0800 && start + 20 <= end && (view.getUint8(start) >>> 4) === 4) {
    const header = (view.getUint8(start) & 15) * 4;
    if (header < 20 || start + header > end) return {label: "Truncated"};
    const ip = n => Array.from({length: 4}, (_, i) => view.getUint8(n + i)).join(".");
    src = ip(start + 12); dst = ip(start + 16); transport = view.getUint8(start + 9);
  } else if (protocol === 0x86dd && start + 40 <= end && (view.getUint8(start) >>> 4) === 6) {
    src = ipv6(view, start + 8); dst = ipv6(view, start + 24); transport = view.getUint8(start + 6);
  } else {
    return {label: "Other"};
  }
  const label = ({1:"ICMP",6:"TCP",17:"UDP",58:"ICMPv6"})[transport] ?? "Other IP";
  return {label, pair: [src,dst].sort().join(" ↔ ")};
}

export function summarizeCapture(buffer) {
  if (buffer.byteLength < 12 || buffer.byteLength > 32 * 1024 * 1024) throw Error("Choose a PCAP or PCAPNG file up to 32 MiB.");
  const v = new DataView(buffer), end = buffer.byteLength;
  const protocols = new Map(), peers = new Map();
  let packets = 0, bytes = 0, omittedPeers = false;
  const add = (offset, captured, wire, link) => {
    if (offset + captured > end || captured > wire) throw Error("Invalid packet lengths.");
    if (++packets > MAX_PACKETS) throw Error("Capture exceeds 500,000 packets. Export a shorter interval.");
    bytes += wire;
    const {label, pair} = decode(v, offset, offset + captured, link);
    protocols.set(label, (protocols.get(label) || 0) + 1);
    if (!pair) return;
    if (peers.size >= MAX_PEERS && !peers.has(pair)) { omittedPeers = true; return; }
    peers.set(pair, (peers.get(pair) || 0) + wire);
  };
  const magic = v.getUint32(0);
  if (magic === 0x0a0d0d0a) {
    let le = false, interfaces = [];
    for (let at = 0; at < end;) {
      if (at + 12 > end) throw Error("Incomplete PCAPNG block.");
      const section = v.getUint32(at) === 0x0a0d0d0a;
      if (section) {
        const order = v.getUint32(at + 8);
        if (order !== 0x4d3c2b1a && order !== 0x1a2b3c4d) throw Error("Invalid PCAPNG byte order.");
        le = order === 0x4d3c2b1a; interfaces = [];
      }
      const u32 = n => v.getUint32(at + n, le);
      const size = u32(4), type = u32(0);
      if (size < 12 || size % 4 || at + size > end || u32(size - 4) !== size) throw Error("Invalid PCAPNG block size.");
      if (section && (size < 28 || v.getUint16(at + 12, le) !== 1)) throw Error("Unsupported PCAPNG section.");
      if (type === 1) {
        if (size < 20 || interfaces.length >= 4096) throw Error("Invalid PCAPNG interface table.");
        interfaces.push({link:v.getUint16(at + 8, le), snap:u32(12)});
      }
      if (type === 6 || type === 2 || type === 3) {
        const simple = type === 3, head = simple ? 12 : 28;
        if (size < head + 4) throw Error("Incomplete PCAPNG packet header.");
        const iface = interfaces[simple ? 0 : type === 2 ? v.getUint16(at + 8, le) : u32(8)];
        if (!iface) throw Error("Capture refers to a missing interface.");
        const wire = u32(simple ? 8 : 24), captured = simple ? Math.min(wire, iface.snap || wire) : u32(20);
        if (Math.ceil(captured / 4) * 4 > size - head - 4) throw Error("Incomplete PCAPNG packet.");
        add(at + head, captured, wire, iface.link);
      }
      at += size;
    }
  } else {
    if (![0xa1b2c3d4,0xd4c3b2a1,0xa1b23c4d,0x4d3cb2a1].includes(magic) || end < 24) throw Error("Unrecognized capture format.");
    const le = magic === 0xd4c3b2a1 || magic === 0x4d3cb2a1;
    if (v.getUint16(4,le) !== 2 || v.getUint16(6,le) !== 4) throw Error("Unsupported PCAP version.");
    const link = v.getUint32(20,le) & 65535;
    for (let at = 24; at < end;) {
      if (at + 16 > end) throw Error("Incomplete PCAP record.");
      const captured = v.getUint32(at + 8, le);
      add(at + 16, captured, v.getUint32(at + 12, le), link);
      at += 16 + captured;
    }
  }
  return {packets, bytes, protocols:[...protocols].sort((a,b)=>b[1]-a[1]), peers:[...peers].sort((a,b)=>b[1]-a[1]).slice(0,12), omittedPeers};
}

