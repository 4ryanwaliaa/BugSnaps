"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import type { Severity } from "@/lib/endpointradar/detections";
import { cn } from "@/lib/utils";

/** Severity in words someone who isn't a security person uses. */
const SEVERITY: Record<Severity, { label: string; className: string }> = {
  CRITICAL: { label: "Urgent", className: "border-red-400/40 bg-red-500/15 text-red-200" },
  HIGH: { label: "Serious", className: "border-orange-400/40 bg-orange-500/15 text-orange-200" },
  MEDIUM: { label: "Worth fixing", className: "border-amber-300/40 bg-amber-400/10 text-amber-200" },
  LOW: { label: "Probably fine", className: "border-sky-400/30 bg-sky-400/10 text-sky-200" },
  INFO: { label: "Normal", className: "border-white/15 bg-white/[0.05] text-slate-300" },
};

export const severityLabel = (severity: Severity) => SEVERITY[severity].label;

export function SeverityChip({ severity }: { severity: Severity }) {
  const { label, className } = SEVERITY[severity];
  return <span className={cn("inline-flex flex-none items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", className)}>{label}</span>;
}

/** Copies text and says so for a moment. `onCopied` runs only when the browser allowed it. */
export function CopyButton({ value, children, done = "Copied", onCopied, onRefused, className }: {
  value: string; children: ReactNode; done?: ReactNode; onCopied?: () => void; onRefused?: () => void; className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          onRefused?.();
          return;
        }
        setCopied(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 2_500);
        onCopied?.();
      }}
    >
      {copied ? <Check className="h-4 w-4 flex-none" aria-hidden="true" /> : <Copy className="h-4 w-4 flex-none" aria-hidden="true" />}
      <span aria-live="polite">{copied ? done : children}</span>
    </button>
  );
}
