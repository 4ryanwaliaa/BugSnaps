"use client";

import { useEffect, useState } from "react";
import { Copy, Check, Download } from "lucide-react";

export function BenchmarkCitation({ citation, dataUrl }: { citation: string; dataUrl: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setState("copied");
    } catch {
      setState("manual");
    }
  }

  return (
    <aside aria-labelledby="cite-title" className="mt-8 rounded-2xl border border-white/10 bg-surface p-6">
      <h3 id="cite-title" className="text-lg">Cite this benchmark</h3>
      <p className="mt-2 max-w-3xl select-all text-sm leading-6 text-muted">{citation}</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" disabled={!ready} onClick={copy} className="site-button site-button-secondary min-h-11 px-4 text-sm">
          {state === "copied" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          <span aria-live="polite">{state === "copied" ? "Citation copied" : "Copy citation"}</span>
        </button>
        <a href={dataUrl} download className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline">
          <Download size={16} aria-hidden /> Download results (JSON)
        </a>
      </div>
      {state === "manual" && <p role="status" className="mt-3 text-sm text-muted">Select the citation above and copy it with your device’s copy command.</p>}
    </aside>
  );
}
