import type { ReactNode } from "react";
import { Download } from "lucide-react";
import { CopyLine } from "@/components/endpointradar/copy-line";
import { cn } from "@/lib/utils";

export const PC_CHECK_FILE = "/downloads/endpointradar/check-my-pc.ps1";
// Right-click > Run with PowerShell is refused for a downloaded, unsigned file.
const PC_CHECK_COMMAND = String.raw`powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\check-my-pc.ps1"`;
const PC_CHECK_SOURCE = "https://github.com/4ryanwaliaa/BugSnaps/blob/main/public/downloads/endpointradar/check-my-pc.ps1";

/**
 * The three steps from "is my PC set up safely?" to an answer, shared by the
 * product page and the workspace. The check is a plain PowerShell file so
 * anyone can read it first: no installer and no Python.
 */
export function PcCheckSteps({ lastStep, className }: { lastStep: ReactNode; className?: string }) {
  const number = "flex h-8 w-8 flex-none items-center justify-center rounded-full border border-teal-300/40 bg-teal-300/10 text-sm font-semibold text-teal-200";
  return (
    <div className={className}>
      <p className="mb-6 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200 lg:hidden">
        This check runs on a Windows PC. On a phone? Open this page on your PC to use it.
      </p>
      <ol className="space-y-7">
        <li className="flex gap-4">
          <span className={number}>1</span>
          <div className="min-w-0">
            <h3 className="font-semibold">Download the check</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">
              The PowerShell script reads your settings without changing them or uploading data. Review the code before running it.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href={PC_CHECK_FILE}
                download="check-my-pc.ps1"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Download size={17} aria-hidden="true" /> <span>Download <span className="max-sm:hidden">check-my-pc.ps1</span><span className="sm:hidden">script</span></span>
              </a>
              <a href={PC_CHECK_SOURCE} target="_blank" rel="noopener noreferrer" className="text-sm text-teal-200 hover:underline">
                Read the code first
              </a>
            </div>
          </div>
        </li>
        <li className="flex gap-4">
          <span className={number}>2</span>
          <div className="min-w-0">
            <h3 className="font-semibold">Run it in PowerShell</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">
              Open the Start menu, type <strong className="font-semibold text-foreground">PowerShell</strong> and open it. Paste this line and press Enter:
            </p>
            <CopyLine label="the line that runs the check" value={PC_CHECK_COMMAND} />
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              It usually takes under a minute and saves a result file on your Desktop.
            </p>
            <details className="mt-3 text-sm text-slate-300">
              <summary className="cursor-pointer text-teal-200">Why paste a line? And what if it doesn&apos;t run?</summary>
              <p className="mt-2 leading-relaxed">
                Windows blocks downloaded scripts by default. This line lets this one file run, this one time, and leaves your Windows setting as it is.
                Only paste lines like this from a site you trust.
              </p>
              <p className="mt-2 leading-relaxed">
                If it says the file does not exist, it was saved somewhere other than Downloads. Type everything up to and including
                &ldquo;-File&rdquo; and a space, drag the file into the PowerShell window, then press Enter.
              </p>
              <p className="mt-2 leading-relaxed">On a work PC your company may block scripts. Ask your IT team before trying to get around that.</p>
            </details>
          </div>
        </li>
        <li className="flex gap-4">
          <span className={cn(number)}>3</span>
          <div className="min-w-0 flex-1">{lastStep}</div>
        </li>
      </ol>
    </div>
  );
}
