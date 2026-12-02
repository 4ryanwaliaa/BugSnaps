import { analyzePhishingUrl, type AnalysisResult } from "./phishing-detector";

export function inspectInput(input: string): AnalysisResult {
  // Refang only the scheme and authority. Paths and secrets are left untouched.
  const trimmed = input.trim();
  if (trimmed.length > 4096) return analyzePhishingUrl(trimmed);
  const scheme = trimmed.replace(/^hxxp(s?):(?:\/\/)/i, "http$1://");
  const split = scheme.match(/^((?:https?:\/\/)?)([^/?#]*)(.*)$/i);
  const normalized = split ? split[1] + split[2].replace(/\[\.\]|\(\.\)/g, ".") + split[3] : scheme;
  const result = analyzePhishingUrl(normalized);
  if (result.ok && normalized !== trimmed) result.findings.unshift({ id: "defanged-input", title: "Defanged address restored for parsing", detail: "hxxp(s) and bracketed dots were normalized locally. No destination was opened.", severity: "info" });
  return result;
}
