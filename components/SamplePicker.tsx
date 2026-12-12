"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

type Sample = { id: string; title: string; blurb: string; goodFor: string; file: string; preview: string; live: string; publishTitle: string };

// The previews are real screenshots of the live demo pages, so "what it becomes" is exactly what people get.
export const SAMPLES: Sample[] = [
  {
    id: "status", title: "Status report", goodFor: "Project updates, client progress, SEO reports",
    blurb: "Status chips, progress bars and a searchable table. The headline tiles are formulas over your data.",
    file: "/examples/q4-site-rollout.xlsx", preview: "/examples/preview-status-report.jpg", live: "/r/demo-q4-site-rollout", publishTitle: "Q4 Site Rollout (sample)",
  },
  {
    id: "directory", title: "Team directory", goodFor: "Staff lists, price lists, event schedules",
    blurb: "A searchable, sortable list. Headcount, teams and \"joined this year\" are formulas over the table.",
    file: "/examples/team-directory.xlsx", preview: "/examples/preview-team-directory.jpg", live: "/r/demo-team-directory", publishTitle: "Team Directory (sample)",
  },
];

const btn = "rounded-lg px-4 py-2 text-sm font-semibold";

export default function SamplePicker() {
  const router = useRouter();
  const name = useId();
  const [pick, setPick] = useState(SAMPLES[0].id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const s = SAMPLES.find((x) => x.id === pick) ?? SAMPLES[0];

  // One click: fetch the sample workbook and publish it through the same endpoint the upload form uses (so the plan limits apply).
  async function publish() {
    setBusy(true); setError("");
    try {
      const file = await (await fetch(s.file)).blob();
      const form = new FormData();
      form.set("title", s.publishTitle);
      form.set("file", new File([file], s.file.split("/").pop() ?? "sample.xlsx"));
      const res = await fetch("/api/reports", { method: "POST", body: form });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) { setError(body.error || "Could not publish the sample. Try again."); return; }
      router.refresh();
    } catch {
      setError("Could not publish the sample. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="mt-5">
      <legend className="font-semibold">No workbook handy? Start from a sample</legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {SAMPLES.map((x) => {
          const on = x.id === pick;
          return (
            <label key={x.id} className={`group block cursor-pointer overflow-hidden rounded-xl border bg-[var(--card)] transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--accent)] ${on ? "border-[var(--accent)] ring-2 ring-[var(--accent)]" : "border-[var(--line)] hover:border-[var(--brand-green)]"}`}>
              <input type="radio" name={name} value={x.id} checked={on} onChange={() => setPick(x.id)} className="sr-only" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.preview} alt={`Preview of the finished ${x.title.toLowerCase()} page`} width={1100} height={640} loading="lazy" className="aspect-[1100/640] w-full border-b border-[var(--line)] object-cover object-top" />
              <span className="block p-3">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{x.title}</span>
                  <span aria-hidden className={`grid h-5 w-5 place-items-center rounded-full border ${on ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--line)]"}`}>
                    {on && <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 6.5l2.2 2.2L9.5 3.8" /></svg>}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-[var(--mute)]">{x.blurb}</span>
                <span className="mt-1 block text-xs text-[var(--mute)]">Good for: {x.goodFor}</span>
              </span>
            </label>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={publish} disabled={busy} className={`${btn} bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-60`}>
          {busy ? "Publishing..." : `Publish the ${s.title.toLowerCase()} sample`}
        </button>
        <a href={s.live} target="_blank" rel="noopener" className={`${btn} border border-[var(--line)] bg-white hover:bg-[var(--bg)]`}>Open live example</a>
        <a href={s.file} download className="text-sm text-[var(--accent)] underline underline-offset-2">Download the .xlsx instead</a>
      </div>
      <p className="mt-2 text-xs text-[var(--mute)]">Publishing creates a real report with fictional data on your account. It counts toward your report limit, and you can delete or replace it any time. To see the numbers move: download the .xlsx, change the data table in Excel, save, and upload it to the same report.</p>
      {error && <p role="alert" className="mt-2 text-sm text-[var(--warn)]">{error}</p>}
    </fieldset>
  );
}
