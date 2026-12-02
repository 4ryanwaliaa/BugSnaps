"use client";

import type { ToolProductId } from "@/lib/plans";

export const LOCAL_TRIALS_STORAGE_KEY = "bugsnaps:local-trials:v1";
export const LOCAL_TRIALS_EVENT = "bugsnaps:trial-updated";
export const TRIAL_DURATION_DAYS = 7;
const TRIAL_DURATION_MS = TRIAL_DURATION_DAYS * 86_400_000;

export type TrialTargetId = ToolProductId | "all-tools-bundle";

export interface LocalTrialRecord {
  targetId: TrialTargetId;
  startedAt: string;
  expiresAt: string;
  workspaceLabel?: string;
  status: "active-preview";
}

export type LocalTrialsMap = Partial<Record<TrialTargetId, LocalTrialRecord>>;

const EMPTY_TRIALS: LocalTrialsMap = {};
let cachedRaw: string | null = null;
let cachedParsed: LocalTrialsMap = EMPTY_TRIALS;
let cachedMinExpiresAtMs = Number.POSITIVE_INFINITY;
let memoryFallback: LocalTrialsMap | null = null;
let memoryMinExpiresAtMs = Number.POSITIVE_INFINITY;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isValidTargetId(value: unknown): value is TrialTargetId {
  return (
    value === "mypentest" ||
    value === "phishlens" ||
    value === "endpointradar" ||
    value === "myrecon" ||
    value === "all-tools-bundle"
  );
}

function sanitizeRecord(
  value: unknown,
  nowMs: number,
  expectedTargetId?: TrialTargetId,
): LocalTrialRecord | null {
  if (!isRecord(value)) return null;
  if (!isValidTargetId(value.targetId)) return null;
  if (expectedTargetId && value.targetId !== expectedTargetId) return null;
  if (typeof value.startedAt !== "string" || typeof value.expiresAt !== "string") return null;
  const expiresMs = Date.parse(value.expiresAt);
  if (!Number.isFinite(expiresMs) || expiresMs <= nowMs) return null;
  const label = typeof value.workspaceLabel === "string" && value.workspaceLabel.trim()
    ? value.workspaceLabel.trim().slice(0, 64)
    : undefined;
  return {
    targetId: value.targetId,
    startedAt: value.startedAt,
    expiresAt: value.expiresAt,
    ...(label ? { workspaceLabel: label } : {}),
    status: "active-preview",
  };
}

function computeMinExpiresAtMs(trials: LocalTrialsMap): number {
  let minExpiresAtMs = Number.POSITIVE_INFINITY;
  for (const entry of Object.values(trials)) {
    if (!entry) continue;
    const expiresMs = Date.parse(entry.expiresAt);
    if (Number.isFinite(expiresMs) && expiresMs < minExpiresAtMs) {
      minExpiresAtMs = expiresMs;
    }
  }
  return minExpiresAtMs;
}

function filterExpiredTrials(
  trials: LocalTrialsMap,
  nowMs: number,
): { map: LocalTrialsMap; changed: boolean; minExpiresAtMs: number } {
  const next: LocalTrialsMap = {};
  let changed = false;
  let minExpiresAtMs = Number.POSITIVE_INFINITY;
  for (const [key, entry] of Object.entries(trials)) {
    if (!isValidTargetId(key) || !entry) {
      changed = true;
      continue;
    }
    const clean = sanitizeRecord(entry, nowMs, key);
    if (!clean) {
      changed = true;
      continue;
    }
    next[key] = clean;
    const expiresMs = Date.parse(clean.expiresAt);
    if (expiresMs < minExpiresAtMs) minExpiresAtMs = expiresMs;
  }
  if (!changed) {
    return { map: trials, changed: false, minExpiresAtMs };
  }
  return {
    map: Object.keys(next).length === 0 ? EMPTY_TRIALS : next,
    changed: true,
    minExpiresAtMs,
  };
}

export function readLocalTrials(): LocalTrialsMap {
  if (typeof window === "undefined") return EMPTY_TRIALS;
  if (memoryFallback !== null) {
    const now = Date.now();
    if (now >= memoryMinExpiresAtMs) {
      const filtered = filterExpiredTrials(memoryFallback, now);
      if (filtered.changed) {
        memoryFallback = filtered.map;
        cachedParsed = filtered.map;
      }
      memoryMinExpiresAtMs = filtered.minExpiresAtMs;
      cachedMinExpiresAtMs = filtered.minExpiresAtMs;
    }
    return memoryFallback;
  }

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(LOCAL_TRIALS_STORAGE_KEY);
  } catch {
    memoryFallback = cachedParsed;
    memoryMinExpiresAtMs = computeMinExpiresAtMs(memoryFallback);
    return memoryFallback;
  }

  if (!raw) {
    cachedRaw = null;
    cachedParsed = EMPTY_TRIALS;
    cachedMinExpiresAtMs = Number.POSITIVE_INFINITY;
    return EMPTY_TRIALS;
  }
  if (raw === cachedRaw) {
    const now = Date.now();
    if (now >= cachedMinExpiresAtMs) {
      const filtered = filterExpiredTrials(cachedParsed, now);
      if (filtered.changed) {
        cachedParsed = filtered.map;
      }
      cachedMinExpiresAtMs = filtered.minExpiresAtMs;
    }
    return cachedParsed;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    cachedRaw = raw;
    cachedParsed = EMPTY_TRIALS;
    cachedMinExpiresAtMs = Number.POSITIVE_INFINITY;
    return EMPTY_TRIALS;
  }

  if (!isRecord(parsed)) {
    cachedRaw = raw;
    cachedParsed = EMPTY_TRIALS;
    cachedMinExpiresAtMs = Number.POSITIVE_INFINITY;
    return EMPTY_TRIALS;
  }

  const now = Date.now();
  const next: LocalTrialsMap = {};
  let minExpiresAtMs = Number.POSITIVE_INFINITY;
  for (const [key, entry] of Object.entries(parsed)) {
    if (!isValidTargetId(key)) continue;
    const clean = sanitizeRecord(entry, now, key);
    if (clean) {
      next[key] = clean;
      const expiresMs = Date.parse(clean.expiresAt);
      if (expiresMs < minExpiresAtMs) minExpiresAtMs = expiresMs;
    }
  }
  const normalized = Object.keys(next).length === 0 ? EMPTY_TRIALS : next;
  cachedRaw = raw;
  cachedParsed = normalized;
  cachedMinExpiresAtMs = minExpiresAtMs;
  return normalized;
}

export function getLocalTrialsServerSnapshot(): LocalTrialsMap {
  return EMPTY_TRIALS;
}

export function getLocalTrial(targetId: TrialTargetId): LocalTrialRecord | null {
  const trials = readLocalTrials();
  return trials[targetId] ?? null;
}

function writeLocalTrials(trials: LocalTrialsMap, targetId: TrialTargetId) {
  if (typeof window === "undefined") return;
  const normalized = Object.keys(trials).length === 0 ? EMPTY_TRIALS : trials;
  const minExpiresAtMs = computeMinExpiresAtMs(normalized);
  try {
    const serialized = JSON.stringify(normalized);
    window.localStorage.setItem(LOCAL_TRIALS_STORAGE_KEY, serialized);
    memoryFallback = null;
    memoryMinExpiresAtMs = Number.POSITIVE_INFINITY;
    cachedRaw = serialized;
    cachedParsed = normalized;
    cachedMinExpiresAtMs = minExpiresAtMs;
  } catch {
    // Ignore storage quota or private-mode errors; browser preview still works in memory.
    memoryFallback = normalized;
    memoryMinExpiresAtMs = minExpiresAtMs;
    cachedParsed = normalized;
    cachedMinExpiresAtMs = minExpiresAtMs;
  }
  try {
    window.dispatchEvent(new CustomEvent(LOCAL_TRIALS_EVENT, { detail: { targetId } }));
  } catch {
    // Ignore environments without CustomEvent support.
  }
}

export function activateLocalTrial(targetId: TrialTargetId, workspaceLabel?: string): LocalTrialRecord {
  const now = Date.now();
  const cleanLabel = workspaceLabel?.trim().slice(0, 64);
  const record: LocalTrialRecord = {
    targetId,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + TRIAL_DURATION_MS).toISOString(),
    ...(cleanLabel ? { workspaceLabel: cleanLabel } : {}),
    status: "active-preview",
  };
  const current = readLocalTrials();
  const next: LocalTrialsMap = { ...current, [targetId]: record };
  writeLocalTrials(next, targetId);
  return record;
}

export function clearLocalTrial(targetId: TrialTargetId): void {
  const current = readLocalTrials();
  if (!(targetId in current)) return;
  const next: LocalTrialsMap = { ...current };
  delete next[targetId];
  writeLocalTrials(next, targetId);
}

export function subscribeLocalTrials(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onUpdate = () => callback();
  window.addEventListener(LOCAL_TRIALS_EVENT, onUpdate);
  window.addEventListener("storage", onUpdate);
  return () => {
    window.removeEventListener(LOCAL_TRIALS_EVENT, onUpdate);
    window.removeEventListener("storage", onUpdate);
  };
}

export function formatTrialDate(isoString: string): string {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) return "7 days";
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
