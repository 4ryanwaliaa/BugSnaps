/** Windows' reported certificate servicing state is informational, not a compliance verdict. */
export function secureBootServicing(value: unknown): { status: string; error: string } {
  const record = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const labels: Record<string, string> = { updated: "Updated", not_started: "Not started", in_progress: "In progress" };
  const status = typeof record.state === "string" && Object.hasOwn(labels, record.state) ? labels[record.state] : "Unknown";
  const code = record.error_code;
  const error = typeof code === "number" && Number.isInteger(code) && code >= 0 && code <= 0xffffffff
    ? `0x${code.toString(16).toUpperCase().padStart(8, "0")}` : "Unknown";
  return { status, error };
}
