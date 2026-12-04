"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/site/content-link";
import { ArrowRight, Check, RotateCcw, ShieldCheck, Sparkles, X } from "lucide-react";
import {
  type Region,
  type ToolProductId,
  getAllToolsBundle,
  getProductPricing,
} from "@/lib/plans";
import { cn } from "@/lib/utils";
import {
  type TrialTargetId,
  activateLocalTrial,
  clearLocalTrial,
  formatTrialDate,
  getLocalTrialsServerSnapshot,
  readLocalTrials,
  subscribeLocalTrials,
} from "./trial-storage";

const TARGET_ORDER: TrialTargetId[] = [
  "mypentest",
  "phishlens",
  "endpointradar",
  "myrecon",
  "all-tools-bundle",
];

function isFullPageNavHref(href: string): boolean {
  return (
    /^https?:\/\//.test(href) ||
    href.startsWith("/mypentest/app") ||
    href.startsWith("/endpointradar/app") ||
    href.startsWith("/endpointradar/managed") ||
    href.startsWith("/phishing-detector/team")
  );
}

function ActionAnchor({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isFullPageNavHref(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

interface TrialDescriptor {
  targetId: TrialTargetId;
  name: string;
  badge: string;
  headline: string;
  summary: string;
  limits: string[];
  localPreviewNote: string;
  postTrialPrice: string;
  postTrialCadence: string;
  launchHref: string;
  launchLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
}

function resolveTrialDescriptor(targetId: TrialTargetId, region: Region): TrialDescriptor {
  if (targetId === "all-tools-bundle") {
    const bundle = getAllToolsBundle(region);
    return {
      targetId,
      name: bundle.name,
      badge: `Save ${bundle.savingsPercent}%`,
      headline: bundle.trialHeadline,
      summary: bundle.trialSummary,
      limits: bundle.trialLimits,
      localPreviewNote: bundle.localPreviewNote,
      postTrialPrice: bundle.formattedPrice,
      postTrialCadence: bundle.cadenceLabel,
      launchHref: "/mypentest/app/new",
      launchLabel: "Open MyPentest workspace",
      secondaryHref: "/pricing#per-tool-title",
      secondaryLabel: "Compare all 4 tools",
    };
  }
  const tool = getProductPricing(targetId, region);
  return {
    targetId,
    name: tool.productName,
    badge: tool.isFlagship ? "Flagship" : "7-day trial",
    headline: tool.trialHeadline,
    summary: tool.trialSummary,
    limits: tool.trialLimits,
    localPreviewNote: tool.localPreviewNote,
    postTrialPrice: tool.formattedPrice,
    postTrialCadence: tool.cadenceLabel,
    launchHref: tool.workspaceHref,
    launchLabel:
      targetId === "mypentest"
        ? "Open MyPentest workspace"
        : targetId === "phishlens"
          ? "Open PhishLens team inbox"
          : targetId === "endpointradar"
            ? "Open EndpointRadar workspace"
            : "Open MyRecon overview",
    secondaryHref: tool.productHref,
    secondaryLabel: `View ${tool.productName} details`,
  };
}

export function TrialCtaButton({
  targetId,
  region = "intl",
  label,
  variant = "primary",
  className,
}: {
  targetId: TrialTargetId;
  region?: Region;
  label?: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const trials = useSyncExternalStore(
    subscribeLocalTrials,
    readLocalTrials,
    getLocalTrialsServerSnapshot,
  );
  const activeTrial = trials[targetId] ?? null;
  const [open, setOpen] = useState(false);
  const [overrideRegion, setOverrideRegion] = useState<Region | null>(null);
  const [prevPropRegion, setPrevPropRegion] = useState(region);
  if (region !== prevPropRegion) {
    setPrevPropRegion(region);
    setOverrideRegion(null);
  }
  const [workspaceLabel, setWorkspaceLabel] = useState("");
  const titleId = useId();
  const inputId = useId();
  const activeRegion = overrideRegion ?? region;
  const descriptor = resolveTrialDescriptor(targetId, activeRegion);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const buttonText = activeTrial
    ? `7-day trial active · Manage`
    : (label ?? "Start 7-day free trial");

  const buttonClasses = cn(
    "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors",
    activeTrial
      ? "border border-success/40 bg-success/15 text-success hover:bg-success/20"
      : variant === "primary"
        ? "bg-primary text-white hover:bg-accent"
        : "border border-white/10 bg-white/[0.04] text-foreground hover:border-white/20",
    className,
  );

  if (targetId === "endpointradar") return <a className={buttonClasses} href="/endpointradar/managed">Open verified Pro trial</a>;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={buttonClasses}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {activeTrial ? (
          <Check className="h-4 w-4 flex-none" aria-hidden="true" />
        ) : (
          <Sparkles className="h-4 w-4 flex-none" aria-hidden="true" />
        )}
        <span>{buttonText}</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-surface p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center rounded-full border border-coral/30 bg-coral/10 px-2.5 py-0.5 font-mono text-[11px] text-coral">
                    {descriptor.badge} · 7-day preview
                  </span>
                  <h2 id={titleId} className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    {descriptor.headline}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close 7-day trial dialog"
                  className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted transition-colors hover:border-white/20 hover:text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-background/70 px-4 py-3 text-sm">
                <div>
                  <span className="text-muted">After 7-day trial: </span>
                  <strong className="font-semibold text-foreground">{descriptor.postTrialPrice}</strong>
                  <span className="text-muted"> · {descriptor.postTrialCadence}</span>
                </div>
                <div className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setOverrideRegion("in")}
                    className={cn(
                      "rounded-full px-2.5 py-1 transition-colors",
                      activeRegion === "in" ? "bg-primary text-white" : "text-muted hover:text-foreground",
                    )}
                  >
                    ₹ INR
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverrideRegion("intl")}
                    className={cn(
                      "rounded-full px-2.5 py-1 transition-colors",
                      activeRegion === "intl" ? "bg-primary text-white" : "text-muted hover:text-foreground",
                    )}
                  >
                    US$ USD
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted">{descriptor.summary}</p>

              <ul className="mt-4 space-y-2">
                {descriptor.limits.map((limit) => (
                  <li key={limit} className="flex gap-2.5 text-sm text-muted">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden="true" />
                    <span>{limit}</span>
                  </li>
                ))}
              </ul>

              {activeTrial ? (
                <div className="mt-5 rounded-xl border border-success/35 bg-success/10 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-success">
                    <ShieldCheck className="h-4 w-4 flex-none" aria-hidden="true" />
                    <span>
                      7-day local trial preview active until {formatTrialDate(activeTrial.expiresAt)}
                    </span>
                  </div>
                  {activeTrial.workspaceLabel && (
                    <p className="mt-1.5 text-xs text-muted">
                      Workspace label: <span className="font-mono text-foreground">{activeTrial.workspaceLabel}</span>
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <ActionAnchor
                      href={descriptor.launchHref}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-accent"
                    >
                      <span>{descriptor.launchLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ActionAnchor>
                    <button
                      type="button"
                      onClick={() => clearLocalTrial(targetId)}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-muted transition-colors hover:border-white/25 hover:text-foreground"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset trial preview</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  className="mt-5 space-y-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    activateLocalTrial(targetId, workspaceLabel);
                  }}
                >
                  <div>
                    <label htmlFor={inputId} className="block text-xs font-medium text-muted">
                      Optional local workspace label
                    </label>
                    <input
                      id={inputId}
                      type="text"
                      value={workspaceLabel}
                      onChange={(event) => setWorkspaceLabel(event.target.value)}
                      placeholder="e.g., staging-app or soc-triage"
                      maxLength={64}
                      className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-background px-3.5 text-sm text-foreground placeholder:text-muted-2 focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="submit"
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-accent"
                    >
                      <span>Activate 7-day free trial</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <ActionAnchor
                      href={descriptor.secondaryHref}
                      className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-foreground transition-colors hover:border-white/25"
                    >
                      {descriptor.secondaryLabel}
                    </ActionAnchor>
                  </div>
                </form>
              )}

              <p className="mt-4 rounded-xl border border-white/[0.06] bg-background/50 p-3 text-xs leading-relaxed text-muted-2">
                {descriptor.localPreviewNote}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export function FreeTrialFlow({
  region = "intl",
  defaultTarget = "mypentest",
  headingLevel = "h3",
  className,
}: {
  region?: Region;
  defaultTarget?: TrialTargetId;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const trials = useSyncExternalStore(
    subscribeLocalTrials,
    readLocalTrials,
    getLocalTrialsServerSnapshot,
  );
  const [selectedTarget, setSelectedTarget] = useState<TrialTargetId>(defaultTarget);
  const [overrideRegion, setOverrideRegion] = useState<Region | null>(null);
  const [prevPropRegion, setPrevPropRegion] = useState(region);
  if (region !== prevPropRegion) {
    setPrevPropRegion(region);
    setOverrideRegion(null);
  }
  const [workspaceLabel, setWorkspaceLabel] = useState("");
  const inputId = useId();

  const activeRegion = overrideRegion ?? region;
  const descriptor = resolveTrialDescriptor(selectedTarget, activeRegion);
  const activeTrial = trials[selectedTarget] ?? null;
  const activeCount = Object.keys(trials).length;
  const HeadingTag = headingLevel;

  const targetMeta: { id: TrialTargetId; shortName: string; price: string }[] = TARGET_ORDER.map((id) => {
    if (id === "all-tools-bundle") {
      const b = getAllToolsBundle(activeRegion);
      return { id, shortName: "All-Tools Bundle", price: `${b.formattedPrice}/mo` };
    }
    const t = getProductPricing(id as ToolProductId, activeRegion);
    return {
      id,
      shortName: t.productName,
      price: t.cadence === "monthly" ? `${t.formattedPrice}/mo` : t.formattedPrice,
    };
  });

  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.08] bg-surface p-6 sm:p-8",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-coral">
            7-day browser trial configurator
          </span>
          <HeadingTag className="mt-1.5 text-xl font-semibold tracking-tight text-foreground">
            Choose a tool or the All-Tools Bundle to preview locally
          </HeadingTag>
        </div>
        <div className="flex items-center gap-3">
          {activeCount > 0 && (
            <span className="rounded-full border border-success/35 bg-success/10 px-3 py-1 font-mono text-xs text-success">
              {activeCount} active preview{activeCount === 1 ? "" : "s"}
            </span>
          )}
          <div className="inline-flex rounded-full border border-white/10 bg-background p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setOverrideRegion("in")}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                activeRegion === "in" ? "bg-primary text-white" : "text-muted hover:text-foreground",
              )}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setOverrideRegion("intl")}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                activeRegion === "intl" ? "bg-primary text-white" : "text-muted hover:text-foreground",
              )}
            >
              US$ USD
            </button>
          </div>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Select tool for 7-day free trial preview"
        className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5"
      >
        {targetMeta.map((item) => {
          const isSelected = selectedTarget === item.id;
          const isTrialRunning = Boolean(trials[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedTarget(item.id)}
              className={cn(
                "flex flex-col items-start rounded-xl border p-3 text-left transition-colors",
                isSelected
                  ? "border-accent/60 bg-accent/10"
                  : "border-white/[0.08] bg-background/60 hover:border-white/20",
              )}
            >
              <div className="flex w-full items-center justify-between gap-1.5">
                <span className="text-sm font-semibold text-foreground">{item.shortName}</span>
                {isTrialRunning && (
                  <span className="h-2 w-2 rounded-full bg-success" title="Trial preview active" />
                )}
              </div>
              <span className="mt-1 font-mono text-xs text-muted">{item.price}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <div className="rounded-xl border border-white/[0.08] bg-background/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-accent">
              {descriptor.badge} · 7 days free
            </span>
            <span className="text-sm text-muted">
              Then <strong className="text-foreground">{descriptor.postTrialPrice}</strong> · {descriptor.postTrialCadence}
            </span>
          </div>
          <p className="mt-3 text-base font-semibold text-foreground">{descriptor.headline}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{descriptor.summary}</p>
          <ul className="mt-4 space-y-2">
            {descriptor.limits.map((limit) => (
              <li key={limit} className="flex gap-2.5 text-sm text-muted">
                <Check className="mt-0.5 h-4 w-4 flex-none text-success" aria-hidden="true" />
                <span>{limit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-background/60 p-5">
          {selectedTarget === "endpointradar" ? <div><h4 className="font-semibold">Verified Pro trial</h4><p className="my-3 text-sm text-muted">Use your verified BugSnaps account to enroll computers and review trial usage.</p><a className="text-teal-300 underline" href="/endpointradar/managed">Open managed workspace</a></div> : activeTrial ? (
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-success/35 bg-success/10 px-3 py-1 text-xs font-medium text-success">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Active until {formatTrialDate(activeTrial.expiresAt)}</span>
              </div>
              <p className="mt-3 text-sm text-muted">
                Your 7-day local trial preview for <strong className="text-foreground">{descriptor.name}</strong> is
                enabled in this browser.
                {activeTrial.workspaceLabel ? (
                  <>
                    {" "}
                    Workspace: <span className="font-mono text-foreground">{activeTrial.workspaceLabel}</span>.
                  </>
                ) : null}
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <ActionAnchor
                  href={descriptor.launchHref}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-accent"
                >
                  <span>{descriptor.launchLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ActionAnchor>
                <div className="flex flex-wrap gap-2">
                  <ActionAnchor
                    href={descriptor.secondaryHref}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-foreground transition-colors hover:border-white/25"
                  >
                    {descriptor.secondaryLabel}
                  </ActionAnchor>
                  <button
                    type="button"
                    onClick={() => clearLocalTrial(selectedTarget)}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-muted transition-colors hover:border-white/25 hover:text-foreground"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                activateLocalTrial(selectedTarget, workspaceLabel);
              }}
            >
              <p className="text-sm font-medium text-foreground">
                Start 7-day free trial for {descriptor.name}
              </p>
              <div>
                <label htmlFor={inputId} className="block text-xs text-muted">
                  Optional workspace or target label
                </label>
                <input
                  id={inputId}
                  type="text"
                  value={workspaceLabel}
                  onChange={(event) => setWorkspaceLabel(event.target.value)}
                  placeholder="e.g., staging.example.com or sec-team"
                  maxLength={64}
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-surface px-3.5 text-sm text-foreground placeholder:text-muted-2 focus:border-accent focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                <span>Start 7-day free trial</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <ActionAnchor
                href={descriptor.secondaryHref}
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-foreground transition-colors hover:border-white/25"
              >
                {descriptor.secondaryLabel}
              </ActionAnchor>
            </form>
          )}
          <p className="mt-4 text-xs leading-relaxed text-muted-2">{descriptor.localPreviewNote}</p>
        </div>
      </div>
    </div>
  );
}
