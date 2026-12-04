import {summarizeCapture} from "./capture.mjs";
import {readClientList} from "./inventory.mjs";
const $ = id => document.getElementById(id);
const el = (tag, value) => Object.assign(document.createElement(tag), {textContent:value ?? ""});
const invoke = window.__TAURI__?.core?.invoke;
let inventory = null, summary = null, selection = null, page = 0, worker = null, generation = 0, liveTimer = 0, liveRun = 0, busy = 0;
const stateNames = {neighbors:"Recently seen",router:"Associated Wi-Fi clients",bluetooth:"Bluetooth devices",csv:"Imported clients",example:"Example clients",picker:"Selected Bluetooth devices"};
function status(message,error=false) { $("status").textContent=message; $("status").dataset.error=String(error); }
async function action(fn) {
  busy++; document.body.classList.add("busy");
  try { await fn(); } catch(e) {status(e.message || String(e),true);}
  finally {if (!--busy) document.body.classList.remove("busy");}
}
function button(id,fn) { $(id).onclick = () => action(fn); }
function displayName(d) {return d.name || "Unnamed device";}
function selectDevice(item) {selection=item; render();}
function render() {
  const all=inventory?.devices || [];
  const query=$("filter").value.trim().toLowerCase();
  const matches=all.filter(d=>[d.name,d.address,d.ip,d.kind,d.interface].some(x=>String(x || "").toLowerCase().includes(query)));
  page=Math.max(0,Math.min(page,Math.ceil(matches.length/25)-1));
  const visible=matches.slice(page*25,page*25+25);
  $("total").textContent=inventory?all.length.toLocaleString():"—";
  $("inventory-label").textContent=stateNames[inventory?.source] || "Inventory entries";
  $("source").textContent=inventory?.label || "Awaiting inventory";
  const kinds=all.reduce((acc,d)=>{acc[d.kind || "unknown"]=(acc[d.kind || "unknown"]||0)+1;return acc;},{});
  $("known").textContent=inventory?Object.keys(kinds).filter(k=>k!=="unknown").length:"—";
  $("types").textContent=Object.entries(kinds).map(([k,n])=>n+" "+k).join(" · ") || "Reported by source";
  $("devices").replaceChildren(...visible.map(d=>{
    const tr=el("tr"),td=el("td"),pick=el("button",displayName(d));pick.onclick=()=>selectDevice(d);td.append(pick);tr.append(td);
    for (const value of [d.kind,d.address,d.interface,d.state]) tr.append(el("td",value || "Unknown"));
    return tr;
  }));
  $("prev").disabled=page===0;$("next").disabled=(page+1)*25>=matches.length;
  $("range").textContent=matches.length?(page*25+1)+"–"+(page*25+visible.length)+" of "+matches.length:"0 entries";
  const mapped=visible.slice(0,8), map=$("map");map.replaceChildren();
  const center=el("span",inventory?.source==="router"?"Router":inventory?.source==="example"?"Example":inventory?"Source":"No source");
  center.className="center";map.append(center);
  mapped.forEach((d,i)=>{
    const angle=2*Math.PI*i/mapped.length-Math.PI/2, x=50+36*Math.cos(angle),y=50+36*Math.sin(angle);
    const line=el("span");line.className="edge";const dx=(x-50)*map.clientWidth/100,dy=(y-50)*map.clientHeight/100;
    Object.assign(line.style,{position:"absolute",left:"50%",top:"50%",height:"1px",background:"#34655e",width:Math.hypot(dx,dy)+"px",transformOrigin:"left",transform:"rotate("+Math.atan2(dy,dx)+"rad)"});
    map.prepend(line);
    const node=el("button",d.name || d.address || "Unnamed");node.style.left=x+"%";node.style.top=y+"%";node.setAttribute("aria-pressed",String(selection===d));node.onclick=()=>selectDevice(d);map.append(node);
  });
  $("map-count").textContent=mapped.length?mapped.length+" displayed":"";
  $("map-note").textContent=inventory?"Lines connect each observation to its source. The list includes every imported entry.":"Relationships appear when an inventory source is loaded.";
  const details=$("details");details.replaceChildren();
  if (!selection) details.append(el("p","Select a device in the map or list to see its evidence."));
  else { const dl=el("dl");const d=selection;for(const [key,value] of Object.entries({Device:displayName(d),Type:d.kind,Address:d.address,IP:d.ip,Interface:d.interface,State:d.state,Source:inventory.label,Observed:d.seenAt || inventory.capturedAt || "Time unavailable",Change:d.change || "No comparable earlier observation"})){dl.append(el("dt",key),el("dd",value || "Unknown"));}details.append(dl);}
}
function loadInventory(source,label,devices,capturedAt="") {
  const previous = inventory?.source===source && inventory.label===label?new Map(inventory.devices.map(d=>[d.address,d])):null;
  if(previous) devices=devices.map(d=>{const old=previous.get(d.address);return {...d,change:!old?"New in this observation":["name","state","interface","kind"].filter(k=>d[k]!==old[k]).join(", ") || "No field changes"};});
  inventory={source,label,devices,capturedAt};selection=devices[0] || null;page=0;$("filter").value="";render();
}
$("filter").oninput=()=>{page=0;render();};button("prev",()=>{page--;render();});button("next",()=>{page++;render();});
new ResizeObserver(()=>render()).observe($("map"));
button("example",()=>{
  loadInventory("example","Synthetic office · example",[
    {name:"Studio laptop",address:"02:00:00:00:00:01",kind:"laptop",interface:"Studio AP",state:"Example association"},
    {name:"Test phone",address:"02:00:00:00:00:02",kind:"phone",interface:"Studio AP",state:"Example association"},
    {name:"",address:"02:00:00:00:00:03",kind:"unknown",interface:"Studio AP",state:"Example association"}
  ]);status("Showing synthetic example data.");
});
$("csv").onchange=()=>action(async()=>{const f=$("csv").files[0];$("csv").value="";if(!f)return;if(f.size>2097152)throw Error("CSV limit is 2 MiB.");const rev=++generation;const data=readClientList(await f.text());if(rev!==generation)return;loadInventory("csv",f.name,data);status("Imported "+data.length+" distinct client entries.");});
function traffic(result) {
  summary=result;$("packets").textContent=result.packets.toLocaleString();$("bytes").textContent=result.bytes.toLocaleString()+" wire bytes";
  const rows=(title,data,unit)=>{const root=el("div"),list=el("ol");root.append(el("h3",title));for(const [k,n] of data)list.append(el("li",k+" · "+n.toLocaleString()+" "+unit));root.append(data.length?list:el("p","No entries in this capture."));return root;};
  $("traffic").replaceChildren(rows("Protocols",result.protocols,"packets"),rows("Busiest address pairs",result.peers,"bytes"));if(result.omittedPeers)$("traffic").append(el("p","Peer list is sampled after 8,192 distinct pairs."));
}
$("capture").onchange=()=>action(async()=>{
  const f=$("capture").files[0];$("capture").value="";if(!f)return;if(f.size>33554432)throw Error("Capture limit is 32 MiB.");
  const rev=++generation;worker?.terminate();status("Reading "+f.name+" locally…");const data=await f.arrayBuffer();if(rev!==generation)return;
  const active=new Worker(new URL("./capture-worker.mjs",import.meta.url),{type:"module"});worker=active;
  active.onmessage=e=>{if(rev===generation){if(e.data.error)status(e.data.error,true);else {traffic(e.data.summary);status("Analyzed "+f.name+" locally.");}}active.terminate();if(worker===active)worker=null;};
  active.onerror=()=>{if(rev===generation)status("Capture reader could not start. Reopen the console and retry.",true);active.terminate();};active.postMessage(data,[data]);
});
button("bluetooth",async()=>{if(!navigator.bluetooth)throw Error("This browser has no Bluetooth picker. Use the desktop Bluetooth view.");const d=await navigator.bluetooth.requestDevice({acceptAllDevices:true});const old=inventory?.source==="picker"?inventory.devices.filter(x=>x.address!==d.id):[];loadInventory("picker","Browser device picker",[...old,{name:d.name,address:d.id,kind:"unknown",state:"Selected by user",seenAt:new Date().toISOString()}]);status("Bluetooth selection recorded. Its browser identifier is device-specific.");});
function save(name,data){if(invoke)return invoke("save_json",{name,data:JSON.stringify(data,null,2)});const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=el("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
button("export",()=>{if(!inventory&&!summary)throw Error("Load an inventory or capture first.");return save("endpointradar-summary.json",{version:1,inventory,traffic:summary});});
button("clear",()=>{++generation;worker?.terminate();stopLive();inventory=summary=selection=null;$("filter").value="";$("packets").textContent="—";$("bytes").textContent="Awaiting capture";$("traffic").replaceChildren(el("p","Open a saved capture to see its traffic summary."));render();status("Session cleared.");});
async function collect(cmd,source,label,args){const r=await invoke(cmd,args);loadInventory(source,label,r.devices,r.capturedAt);status(r.warnings?.join(" · ") || "Updated "+label);}
async function adapters(){const r=await invoke("adapter_counters");$("adapter").replaceChildren(...r.adapters.map(a=>{const opt=el("option",a.name);opt.value=a.name;return opt;}));status(r.adapters.length+" adapters available.");}
function stopLive(){liveRun++;clearTimeout(liveTimer);$("rates").textContent="Traffic collection stopped.";}
async function startLive(){
  stopLive();if(!$("adapter").value)await adapters();const name=$("adapter").value;if(!name)throw Error("No adapter is available.");
  const run=liveRun;let prev=null;
  const tick=async()=>{try{const r=await invoke("adapter_counters");if(run!==liveRun)return;const a=r.adapters.find(a=>a.name===name);if(!a)throw Error("Adapter disconnected. Refresh the adapter list.");const now=performance.now();if(prev){const seconds=(now-prev.time)/1000,rate=k=>Math.round(Math.max(0,(a[k]-prev.a[k])/seconds)).toLocaleString();$("rates").textContent=name+" · RX "+rate("rxBytes")+" B/s · TX "+rate("txBytes")+" B/s · "+rate("rxPackets")+" packets/s in · "+rate("txPackets")+" packets/s out";}else $("rates").textContent="Collecting adapter counters…";prev={a,time:now};liveTimer=setTimeout(tick,1500);}catch(e){if(run===liveRun){stopLive();status(String(e.message||e),true);}}};await tick();
}
const commands={"devices":()=>{$("devices").scrollIntoView();status((inventory?.devices.length||0)+" entries in the current view.");},"report export":()=>$("export").click(),"capture open":()=>$("capture").click(),"wifi import":()=>$("csv").click(),"bluetooth pick":()=>$("bluetooth").click()};
if(invoke){
  $("mode").textContent="Desktop · local collector";$("native").hidden=false;
  for(const a of document.querySelectorAll("a[href^='/']")){a.href="https://bugsnaps.in"+a.getAttribute("href");a.target="_blank";a.rel="noopener noreferrer";}
  button("neighbors",()=>collect("network_neighbors","neighbors","Local neighbor table"));button("ble",()=>collect("bluetooth_devices","bluetooth","Operating system Bluetooth"));button("adapters",adapters);
  button("interfaces",async()=>{const r=await invoke("capture_interfaces");$("interface-list").textContent=r.listing || r.adapters.join("\n");});
  $("sample").onsubmit=e=>{e.preventDefault();const btn=e.target.querySelector("button");btn.disabled=true;action(async()=>{try{status("Sampling headers on the selected adapter…");const r=await invoke("capture_sample",{interface:e.target.elements.interface.value.trim()});const bytes=Uint8Array.from(atob(r.capture),c=>c.charCodeAt(0));traffic(summarizeCapture(bytes.buffer));status("Five-second local sample · "+r.interface);}finally{btn.disabled=false;}});};
  button("posture",async()=>save("endpointradar-posture.json",await invoke("posture_report")));
  $("live").onsubmit=e=>{e.preventDefault();action(startLive);};button("stop-live",stopLive);
  $("router").onsubmit=e=>{e.preventDefault();const args=Object.fromEntries(new FormData(e.target));e.target.elements.password.value="";action(()=>collect("router_clients","router",args.host,args));};
  $("pair").onsubmit=e=>{e.preventDefault();const code=e.target.elements.code.value.trim().toLowerCase();e.target.reset();action(async()=>{await invoke("pair_collector",{code});status("Paired to workspace.");});};
  button("startup",async()=>{await invoke("launch_at_login",{enabled:$("startup-choice").checked});status("Login preference saved.");});
  button("sync",async()=>{const s=await invoke("sync_inventory");status(s.paired?(s.notice || ("Sync complete · "+s.pending+" pending")):"Pair this collector first.");});button("unpair",async()=>{if(confirm("Unpair this collector and stop its cloud reports?")){await invoke("unpair_collector");status("Collector unpaired.");}});
  Object.assign(commands,{"wifi clients":()=>{const f=$("router");f.closest("details").open=true;f.elements.host.focus();},"bluetooth devices":()=>$("ble").click(),"traffic start":startLive,"traffic stop":stopLive,"devices refresh":()=>$("neighbors").click()});
}
commands.help=()=>status(Object.keys(commands).join(" · "));
for(const key of Object.keys(commands))$("verbs").append(Object.assign(el("option"),{value:key}));
$("commands").onsubmit=e=>{e.preventDefault();action(async()=>{const cmd=$("command").value.trim().toLowerCase();if(!Object.hasOwn(commands,cmd))throw Error("Unknown command. Type help for the supported commands.");await commands[cmd]();});};
render();

