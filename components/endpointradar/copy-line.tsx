"use client";

import { useState } from "react";

/** A line to paste somewhere else, with a button that copies it. */
export function CopyLine({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-2 flex items-start gap-3 rounded-lg border border-white/10 bg-surface-2 p-3">
      <code className="min-w-0 flex-1 whitespace-pre-wrap break-all text-xs leading-5 text-blue-100">{value}</code>
      <button
        type="button"
        aria-label={`Copy ${label}`}
        className="min-h-8 shrink-0 rounded-md border border-white/15 px-2.5 text-xs text-zinc-200 hover:bg-white/10"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          } catch {
            // The line can still be selected by hand.
          }
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
