export function readClientList(text) {
  const rows = []; let row = [], cell = "", quoted = false, closed = false;
  const input = text.replace(/^\uFEFF/, "");
  if (input.length > 2 * 1024 * 1024) throw Error("CSV limit is 2 MiB.");
  for (let i = 0; i <= input.length; ++i) {
    const c = input[i];
    if (quoted) {
      if (c === undefined) throw Error("Unclosed quoted field.");
      if (c !== '"') { cell += c; continue; }
      if (input[i+1] === '"') { cell += '"'; ++i; } else { quoted = false; closed = true; }
    } else if (c === ',' || c === '\n' || c === '\r' || c === undefined) {
      row.push(cell.trim()); cell = ""; closed = false;
      if (row.length > 64) throw Error("CSV exceeds 64 columns.");
      if (c !== ',') {
        if (row.some(Boolean)) rows.push(row);
        if (rows.length > 10001) throw Error("CSV exceeds 10,000 rows.");
        row = [];
        if (c === '\r' && input[i+1] === '\n') ++i;
      }
    } else if (c === '"' && !cell && !closed) quoted = true;
    else if (closed || c === '"') throw Error("Invalid quoting in CSV.");
    else cell += c;
  }
  const headers = rows.shift()?.map(h=>h.toLowerCase().replace(/[ -]/g,"_")) || [];
  if (new Set(headers).size !== headers.length || !["mac","ip","mac_address","ip_address"].some(h=>headers.includes(h))) throw Error("Include a mac or ip column. Download the example for the supported headings.");
  const found = new Map();
  for (const [index, fields] of rows.entries()) {
    if (fields.length !== headers.length) throw Error("Unexpected number of columns in data row " + (index+1));
    const get = (...keys) => keys.map(k=>fields[headers.indexOf(k)]).find(Boolean) || "";
    const mac = get("mac","mac_address").toLowerCase().replaceAll("-",":"), ip = get("ip","ip_address");
    if (!mac && !ip) throw Error("Missing device address in data row " + (index+1));
    if (mac && !/^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/.test(mac)) throw Error("Invalid MAC address in data row " + (index+1));
    const kind = get("type","kind").toLowerCase();
    const stamp = get("seen_at");
    if (stamp && !Number.isFinite(Date.parse(stamp))) throw Error("Invalid observation date in data row " + (index+1));
    const device = {name:get("name","hostname","host_name"), address:mac || ip, ip, kind:["phone","laptop","other"].includes(kind)?kind:"unknown", interface:get("access_point","interface"), state:"In imported list", seenAt:stamp};
    const old = found.get(device.address);
    if (!old || !old.seenAt || (stamp && Date.parse(stamp) >= Date.parse(old.seenAt))) found.set(device.address,device);
  }
  return [...found.values()];
}

