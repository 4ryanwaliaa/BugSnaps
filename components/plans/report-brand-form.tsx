"use client";

import { useEffect, useId, useState } from "react";
import { Notice, buttonClass } from "@/components/mypentest/app/ui";
import { BRAND_LOGO_MAX_BYTES, BRAND_NAME_MAX, cleanBrandName, readBrand, saveBrand, savedBrand, type ReportLogo } from "@/lib/mypentest/report-brand";

const readFile = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(new Error("That file couldn't be read."));
  reader.readAsDataURL(file);
});

async function readLogo(file: File): Promise<ReportLogo> {
  if (!["image/png", "image/jpeg"].includes(file.type)) throw new Error("Choose a PNG or JPEG picture.");
  if (file.size > BRAND_LOGO_MAX_BYTES) throw new Error(`Choose a picture under ${BRAND_LOGO_MAX_BYTES / 1000} KB.`);
  const data = await readFile(file);
  const image = new window.Image();
  image.src = data;
  try {
    await image.decode();
  } catch {
    throw new Error("That picture couldn't be opened. Try another file.");
  }
  return { data, width: image.naturalWidth, height: image.naturalHeight };
}

/** The name and logo that go on an agency's reports. They never leave this browser. */
export function ReportBrandForm() {
  const id = useId();
  const [name, setName] = useState("");
  const [logo, setLogo] = useState<ReportLogo | null>(null);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    const brand = savedBrand();
    if (!brand) return;
    setName(brand.name);
    setLogo(brand.logo);
    setSaved(true);
  }, []);

  async function choose(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    try {
      setLogo(await readLogo(file));
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "That picture couldn't be used." });
    }
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    const brand = readBrand({ name, logo });
    if (!brand) return setMessage({ tone: "error", text: "Type the name to show on your reports." });
    try {
      saveBrand(brand);
      setName(brand.name);
      setSaved(true);
      setMessage({ tone: "ok", text: `New MyPentest reports made in this browser now show ${brand.name}.` });
    } catch {
      setMessage({ tone: "error", text: "This browser didn't let us save that. Check that it isn't in private mode, or use a smaller logo." });
    }
  }

  function remove() {
    try { saveBrand(null); } catch { /* Nothing was kept, so there is nothing to remove. */ }
    setName(""); setLogo(null); setSaved(false);
    setMessage({ tone: "ok", text: "Removed. New reports show BugSnaps MyPentest again." });
  }

  return (
    <form onSubmit={save} className="rounded-2xl border border-white/[0.08] bg-surface p-5 sm:p-6">
      <h2 className="text-xl font-semibold tracking-tight">Your name on reports</h2>
      <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-muted">
        Used on the MyPentest PDF, web page and Markdown reports and to-do lists. JSON and SARIF files, and tickets you copy one by one, still name BugSnaps.
        Your name and logo stay in this browser, so set them up again on another computer.
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-medium">Agency name</label>
          <input id={`${id}-name`} value={name} maxLength={BRAND_NAME_MAX} onChange={(e) => setName(e.target.value)} onBlur={() => setName(cleanBrandName(name))} autoComplete="organization"
            className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-background px-3 text-sm" />
        </div>
        <div>
          <label htmlFor={`${id}-logo`} className="text-sm font-medium">Logo <span className="font-normal text-muted">(PNG or JPEG, optional)</span></label>
          <input id={`${id}-logo`} type="file" accept="image/png,image/jpeg" onChange={(e) => void choose(e.target.files?.[0])}
            className="mt-2 block w-full text-sm text-muted file:mr-3 file:h-11 file:rounded-xl file:border file:border-white/15 file:bg-background file:px-3 file:text-sm file:text-foreground" />
          {logo && (
            <span className="mt-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- a picture from this device, not from the site */}
              <img src={logo.data} alt="Your logo" className="h-10 max-w-44 rounded bg-white object-contain p-1" />
              <button type="button" onClick={() => setLogo(null)} className="min-h-11 text-sm text-accent hover:underline">Remove logo</button>
            </span>
          )}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className={buttonClass.primary}>Save</button>
        {saved && <button type="button" onClick={remove} className={buttonClass.secondary}>Use BugSnaps again</button>}
      </div>
      {message && <Notice tone={message.tone} className="mt-4">{message.text}</Notice>}
    </form>
  );
}
