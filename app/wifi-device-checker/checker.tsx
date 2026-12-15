"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, Copy, FileUp, Laptop, LockKeyhole, Play, Router, Trash2 } from "lucide-react";
import { readClientList, compareClients } from "@/public/endpointradar-console/inventory.mjs";

const windowsCommand =
  "Get-NetNeighbor -AddressFamily IPv4 -State Reachable,Stale,Delay,Probe | Select-Object IPAddress,LinkLayerAddress,InterfaceAlias,State | ConvertTo-Csv -NoTypeInformation | Set-Clipboard";
const example = `name,ip,mac,status
Studio laptop,192.0.2.10,02:00:00:00:00:10,Connected
Personal phone,192.0.2.20,02:00:00:00:00:20,Connected
Living room TV,192.0.2.24,02:00:00:00:00:24,Connected
,192.0.2.28,02:00:00:00:00:28,Connected`;
const earlier = example
  .replace(".20,", ".22,")
  .replace(",192.0.2.28,02:00:00:00:00:28", "Printer,192.0.2.29,02:00:00:00:00:29");
type List = ReturnType<typeof readClientList>;
type Data = { now: List; before?: List; source: string };
const modes = ["Router list", "Windows PC"] as const;
const filters = ["All", "Added", "Changed", "Missing", "Same"];

function parse(text: string) {
  const result = readClientList(text.trim());
  if (!result.length) throw Error("No entries found. Include the column headings and at least one device.");
  return result;
}

export function Checker() {
  const [mode, setMode] = useState<(typeof modes)[number]>("Router list");
  const [data, setData] = useState<Data>();
  const [csv, setCsv] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const revision = useRef(0);
  const demo = data?.source === "Sample data";
  function reset(next?: Data) {
    revision.current++;
    setBusy(false);
    setError("");
    setQuery("");
    setCsv("");
    setCopied(false);
    setData(next);
    setPage(0);
    setFilter("All");
    if (next) requestAnimationFrame(() => output.current?.focus());
  }
  function load(text: string) {
    const now = parse(text);
    reset({ now, before: data?.source === mode ? data.now : undefined, source: mode });
  }
  async function read(file: File) {
    const id = ++revision.current;
    setBusy(true);
    try {
      if (file.size > 2 * 1024 * 1024) throw Error("Choose a CSV file under 2 MiB.");
      const text = await file.text();
      if (id === revision.current) load(text);
    } catch (e) {
      if (id === revision.current) setError(e instanceof Error ? e.message : "Could not read this file.");
    } finally {
      if (id === revision.current) setBusy(false);
    }
  }
  const rows = data ? compareClients(data.now, data.before ?? []) : [];
  const shown = rows.filter(
    ({ device, change }) =>
      (filter === "All" || filter === change) &&
      [device.address, device.ip, device.name, device.interface, device.state]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="wifi-box">
      <div className="wifi-tabs">
        {modes.map((m, i) => (
          <button
            type="button"
            key={m}
            disabled={busy}
            aria-pressed={mode === m}
            onClick={() => {
              if (m !== mode) {
                setMode(m);
                setCsv("");
                setCopied(false);
                setError("");
              }
            }}
          >
            {i ? <Laptop size={17} /> : <Router size={17} />}
            {m}
          </button>
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={() => reset({ now: parse(example), before: parse(earlier), source: "Sample data" })}
        >
          <Play size={15} />
          Try a demo
        </button>
      </div>
      <div className="wifi-body">
        {mode === "Router list" ? (
          <>
            <h2>Import your router’s device list</h2>
            <p>
              Open your router app or admin page. Under <strong>Connected devices</strong> or{" "}
              <strong>Clients</strong>, filter for Wi-Fi and export CSV, or copy the table with its headings.
            </p>
            <p>
              Include a MAC or IP column. Name, status and interface are optional.{" "}
              <a href="/downloads/endpointradar/examples/wifi-clients.csv" download>
                Download sample CSV
              </a>
            </p>
          </>
        ) : (
          <>
            <h2>Read your PC’s network cache</h2>
            <p>
              Review this command and run it in Windows PowerShell. It copies existing IPv4 neighbor records from
              all interfaces to your clipboard, replacing its contents. Paste below and check the Wi-Fi interface.
              No probes are sent.
            </p>
            <div className="wifi-code">
              <code>{windowsCommand}</code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(windowsCommand);
                    setCopied(true);
                    setError("");
                  } catch {
                    setError("Clipboard permission unavailable. Select and copy the command above.");
                  }
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p>Windows can miss clients and retain older entries. If the cache is empty, use the router list.</p>
          </>
        )}
        {data && !demo && data.source !== mode && (
          <p>Importing this source starts a new comparison and replaces the previous lists.</p>
        )}
        <label htmlFor="clients">{data?.source === mode ? "Next snapshot for comparison" : "Device list"}</label>
        <textarea
          id="clients"
          spellCheck={false}
          autoComplete="off"
          maxLength={2097153}
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          placeholder={
            mode === "Router list"
              ? "Paste a CSV or tab-separated table here…"
              : "Paste the PowerShell clipboard output here…"
          }
        />
        <div className="wifi-actions">
          <input
            ref={file}
            type="file"
            hidden
            accept=".csv,.tsv,.txt"
            aria-label="Device list file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void read(f);
            }}
          />
          <button
            type="button"
            className={"suite-btn" + (csv.trim() ? "" : " primary")}
            disabled={busy}
            onClick={() => file.current?.click()}
          >
            <FileUp size={17} />
            {data?.source === mode ? "Compare file" : "Choose file"}
          </button>
          <button
            type="button"
            className={"suite-btn" + (csv.trim() ? " primary" : "")}
            disabled={!csv.trim() || busy}
            onClick={() => {
              try {
                load(csv);
              } catch (e) {
                setError(e instanceof Error ? e.message : "Invalid device list.");
              }
            }}
          >
            {data?.source === mode ? "Compare lists" : "Review list"} <ArrowRight size={17} />
          </button>
          <span>
            <LockKeyhole size={15} /> Local processing
          </span>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-amber-300">
            {error}
          </p>
        )}
      </div>
      {data && (
        <div tabIndex={-1} ref={output} className="wifi-body wifi-output">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>
              {data.source} · {data.now.length} {data.now.length === 1 ? "entry" : "entries"}
            </h2>
            <button
              type="button"
              className="flex items-center gap-2 text-sm text-slate-300"
              onClick={() => reset()}
            >
              <Trash2 size={15} />
              Clear lists
            </button>
          </div>
          <p>
            {demo
              ? "This example compares two fictional lists. Import your own to start fresh."
              : data.before
                ? "Comparing your latest list with the previous one. Load another list to move the comparison forward."
                : "Load a second list above to see what changed. Keep this tab open."}
          </p>
          <p>
            Matched by MAC address when available, otherwise by IP. State comes from the source list. Missing
            entries may still be connected.
          </p>
          <input
            type="search"
            aria-label="Filter devices"
            autoComplete="off"
            placeholder="Find a name, address or interface"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
          {data.before && (
            <div className="suite-filters">
              {filters.map((f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  type="button"
                  onClick={() => {
                    setFilter(f);
                    setPage(0);
                  }}
                >
                  {f} {f === "All" ? rows.length : rows.filter((r) => r.change === f).length}
                </button>
              ))}
            </div>
          )}
          <ul>
            {shown.slice(page * 25, (page + 1) * 25).map(({ device: d, old, change }) => (
              <li key={d.address}>
                <div>
                  <strong>{d.name || "Unnamed device"}</strong>
                  <small>
                    {d.interface || "Interface unspecified"} · {d.state}
                    {d.seenAt && " · " + d.seenAt}
                  </small>
                </div>
                <div>
                  <code>{d.ip || "No IP provided"}</code>
                  <small>{d.address !== d.ip ? d.address : "IP match only"}</small>
                </div>
                {data.before && <span data-change={change}>{change}</span>}
                {old && change === "Changed" && (
                  <small className="col-span-full">
                    Previously {[old.name, old.ip, old.interface, old.state].filter(Boolean).join(" · ")}
                  </small>
                )}
              </li>
            ))}
          </ul>
          {!shown.length && <p>No matching entries.</p>}
          {shown.length > 25 && (
            <div className="wifi-actions">
              <button type="button" className="suite-btn" disabled={!page} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              {page + 1} / {Math.ceil(shown.length / 25)}
              <button
                type="button"
                className="suite-btn"
                disabled={(page + 1) * 25 >= shown.length}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
