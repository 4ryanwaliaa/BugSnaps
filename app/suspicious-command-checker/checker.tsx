"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, CircleHelp, OctagonX, Trash2 } from "lucide-react";
import { CopyButton, SeverityChip } from "@/components/endpointradar/finding-ui";
import { trackEvent } from "@/lib/analytics";
import { checkCommand, MAX_COMMAND, type CommandResult } from "@/lib/endpointradar/command-check";
import { COLLECTOR_COMMAND } from "@/lib/endpointradar/pc-snapshot";
import { cn } from "@/lib/utils";

/** What a fake "prove you're human" page puts on the clipboard. The address is a reserved example that doesn't exist. */
const SCAM_EXAMPLE = "mshta https://verify-human.example/check.hta # I am not a robot: ID 4821";

const VERDICT: Record<CommandResult["verdict"], { title: string; text: string; tone: string; icon: string; Icon: typeof OctagonX }> = {
  stop: {
    title: "Don't run this",
    text: "It does what malware does. A real website, bank or support person never asks you to paste something like this.",
    tone: "border-red-400/40 bg-red-500/[0.1]", icon: "text-red-300", Icon: OctagonX,
  },
  danger: {
    title: "Risky. Don't run it unless you know who made it",
    text: "Some real installers do this too. If it came from a pop-up, an email, a video or a “prove you're human” page, it's a scam.",
    tone: "border-orange-400/40 bg-orange-500/[0.09]", icon: "text-orange-300", Icon: AlertTriangle,
  },
  caution: {
    title: "Be careful with this one",
    text: "It can be normal, but it does something worth knowing about first. Read the reasons below.",
    tone: "border-amber-300/35 bg-amber-400/[0.08]", icon: "text-amber-200", Icon: AlertTriangle,
  },
  none: {
    title: "Nothing on our list matched",
    text: "That doesn't make it safe. Only run a command if you know who gave it to you and what it's for.",
    tone: "border-white/15 bg-white/[0.04]", icon: "text-slate-300", Icon: CircleHelp,
  },
};

export function CommandChecker() {
  const [command, setCommand] = useState("");
  const [from, setFrom] = useState<"typed" | "scam" | "ours">("typed");
  const result = useMemo(() => (command.trim() ? checkCommand(command) : null), [command]);
  const load = (value: string, source: typeof from) => { setCommand(value); setFrom(source); };
  const verdict = result ? VERDICT[result.verdict] : null;

  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-surface p-4 sm:p-7">
      <label className="block text-lg font-semibold" htmlFor="command">Paste the command here</label>
      <p id="command-help" className="mt-1 text-sm leading-relaxed text-slate-400">It&apos;s only read, never run, and it stays in this tab.</p>
      <textarea
        id="command"
        aria-describedby="command-help"
        value={command}
        maxLength={MAX_COMMAND}
        onChange={(event) => load(event.target.value, "typed")}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        placeholder="powershell -w hidden …"
        className="mt-3 block h-28 w-full rounded-xl border border-white/15 bg-surface-2 p-3.5 font-mono text-base leading-relaxed text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-teal-300/60 sm:text-sm"
      />
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {command
          ? <button type="button" onClick={() => load("", "typed")} className="inline-flex min-h-11 items-center gap-2 text-slate-300 hover:text-accent"><Trash2 className="h-4 w-4" aria-hidden="true" />Clear</button>
          : <button type="button" onClick={() => load(SCAM_EXAMPLE, "scam")} className="min-h-11 font-medium text-teal-200 hover:underline">Try a scam example</button>}
        {from !== "ours" && <button type="button" onClick={() => load(COLLECTOR_COMMAND, "ours")} className="min-h-11 text-left font-medium text-teal-200 hover:underline">Check our own PC check line</button>}
      </div>

      <div aria-live="polite">
        {result && verdict && (
          <div className="mt-4">
            {from === "scam" && <p className="mb-3 text-sm text-sky-100"><strong className="font-semibold">Example.</strong> This is what a fake &ldquo;prove you&apos;re human&rdquo; page copies for you.</p>}
            {from === "ours" && <p className="mb-3 text-sm leading-relaxed text-sky-100"><strong className="font-semibold">This one is ours.</strong> It&apos;s the line from the <a href="/endpointradar/scan" className="underline underline-offset-2">PC check</a>. It reads a few lists and copies them to your clipboard.</p>}
            <section key={result.verdict} aria-label="What we found" className={cn("er-rise flex gap-4 rounded-2xl border p-5", verdict.tone)}>
              <verdict.Icon className={cn("mt-0.5 h-8 w-8 flex-none", verdict.icon)} aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{verdict.title}</h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-slate-300">{verdict.text}</p>
              </div>
            </section>

            {result.findings.length > 0 && (
              <ul className="mt-3 space-y-2.5">
                {result.findings.map((finding) => (
                  <li key={finding.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed">
                    <SeverityChip severity={finding.severity} />
                    <p className="mt-2 font-medium text-foreground">{finding.title}{finding.hidden ? " (in the scrambled part)" : ""}</p>
                    <p className="mt-1 text-slate-300">{finding.why}</p>
                  </li>
                ))}
              </ul>
            )}
            {result.decoded && (
              <section className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
                <h3 className="font-medium text-foreground">The scrambled part says</h3>
                <code className="mt-2 block max-h-40 overflow-y-auto whitespace-pre-wrap break-all rounded-lg bg-surface-2 p-3 text-xs leading-5 text-slate-200" tabIndex={0}>{result.decoded}</code>
              </section>
            )}
            {(result.tools.length > 0 || result.addresses.length > 0) && (
              <section className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed">
                <h3 className="font-medium text-foreground">What the words mean</h3>
                <dl className="mt-2 space-y-1.5 text-slate-300">
                  {result.tools.map((tool) => (
                    <div key={tool.name} className="sm:flex sm:gap-3">
                      <dt className="font-mono text-xs leading-6 text-teal-100 sm:w-44 sm:flex-none">{tool.name}</dt>
                      <dd>{tool.meaning}</dd>
                    </div>
                  ))}
                  {result.addresses.length > 0 && (
                    <div className="sm:flex sm:gap-3">
                      <dt className="font-mono text-xs leading-6 text-teal-100 sm:w-44 sm:flex-none">Web address</dt>
                      <dd className="min-w-0 break-all">{result.addresses.join(", ")}<span className="block text-slate-400">Don&apos;t open it to find out what it is.</span></dd>
                    </div>
                  )}
                </dl>
              </section>
            )}
            {from === "typed" && result.verdict !== "none" && (
              <CopyButton
                value={`${verdict.title}. I checked a command I was told to paste: ${result.findings.map((finding) => finding.title.toLowerCase()).join("; ")}. Check yours at https://bugsnaps.in/suspicious-command-checker`}
                className="er-button mt-4"
              >
                Copy a warning to send
              </CopyButton>
            )}
          </div>
        )}
      </div>

      <section aria-labelledby="already-ran" className="mt-7 rounded-2xl border border-teal-300/25 bg-teal-300/[0.05] p-5">
        <h2 id="already-ran" className="text-lg font-semibold">Already ran it?</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-300">
          <li>Disconnect that PC from the internet.</li>
          <li>From another device, change your email and bank passwords and sign out everywhere.</li>
          <li>On the PC, open Windows Security, Virus &amp; threat protection, Scan options, and run Microsoft Defender Antivirus (offline scan).</li>
          <li>Then look at what&apos;s still running and what starts with Windows.</li>
        </ol>
        <a href="/endpointradar/scan" onClick={() => trackEvent("command_check_pc_click")} className="er-button er-button-main mt-4">Check my PC free <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
      </section>
    </div>
  );
}
