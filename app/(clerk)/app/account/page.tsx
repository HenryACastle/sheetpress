import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import AccountMenu from "@/components/AccountMenu";
import BillingPanel from "@/components/BillingPanel";
import Logo from "@/components/Logo";
import { ProBadge } from "@/components/ProLock";
import { currentLimits } from "@/lib/plan-server";
import { FREE, PRO, PRO_PRICE, mb } from "@/lib/plans";
import { listReports } from "@/lib/reports";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plan and billing | SheetPress", robots: { index: false } };

const n = (v: number) => v.toLocaleString();
const rows: [string, string, string][] = [
  ["Reports", n(FREE.maxReports), n(PRO.maxReports)],
  ["Rows per sheet", n(FREE.maxRowsPerSheet), n(PRO.maxRowsPerSheet)],
  ["Sheets per workbook", n(FREE.maxSheets), n(PRO.maxSheets)],
  ["File size", mb(FREE.maxFileBytes), mb(PRO.maxFileBytes)],
  ["Custom domains", n(FREE.maxCustomDomains), n(PRO.maxCustomDomains)],
  ["Password protection", "Yes", "Yes"],
  ["Remove the “Built with SheetPress” line", "No", "Yes"],
];

function Meter({ label, used, max }: { label: string; used: number; max: number }) {
  const pct = Math.min(100, Math.round((used / max) * 100));
  const near = pct >= 80;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm"><span>{label}</span><span className={near ? "font-semibold text-[var(--warn)]" : "text-[var(--mute)]"}>{used} of {max}</span></div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--line)]" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(used, max)}>
        <div className={`h-full rounded-full ${near ? "bg-[var(--warn)]" : "bg-[var(--accent)]"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default async function Account({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const { welcome } = await searchParams;
  const limits = await currentLimits();
  const list = await listReports(userId);
  const isPro = limits.label === "Pro";
  const domains = list.filter((r) => r.customDomain).length;
  return (
    <>
      <header className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4"><Logo /><AccountMenu /></header>
      <main className="mx-auto max-w-4xl space-y-6 px-4 pb-20">
        <div>
          <Link href="/app" className="text-sm text-[var(--mute)] underline">Back to dashboard</Link>
          <h1 className="mt-2 text-2xl font-bold">Plan and billing</h1>
        </div>

        {welcome === "pro" && isPro && (
          <p role="status" className="rounded-xl border border-[var(--brand-green)] bg-[var(--accent-tint)] p-4 text-sm font-medium">You are on Pro. Thank you! Your new limits are active now.</p>
        )}

        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5" aria-labelledby="usage-h">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="usage-h" className="text-lg font-semibold">Your plan</h2>
            {isPro ? <ProBadge /> : <span className="rounded bg-[var(--line)] px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--mute)]">Free</span>}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Meter label="Reports published" used={list.length} max={limits.maxReports} />
            <Meter label="Custom domains" used={domains} max={limits.maxCustomDomains} />
          </div>
          <p className="mt-4 text-sm text-[var(--mute)]">Up to {mb(limits.maxFileBytes)} per file, {n(limits.maxRowsPerSheet)} rows per sheet, {limits.maxSheets} sheets per workbook.</p>
        </section>

        <section className={`rounded-xl border p-5 sm:p-6 ${isPro ? "border-[var(--line)] bg-[var(--card)]" : "border-[var(--brand-green)] bg-[var(--accent-tint)]"}`} aria-labelledby="up-h">
          <h2 id="up-h" className="text-lg font-semibold">{isPro ? "Billing" : "Go Pro"}</h2>
          {!isPro && (
            <p className="mb-4 mt-1 text-sm text-[var(--slate)]">
              Publish up to {PRO.maxReports} reports, load {n(PRO.maxRowsPerSheet)} rows per sheet, put them on up to {PRO.maxCustomDomains} of your own domains, and drop the SheetPress line from your reports and password pages.
            </p>
          )}
          <div className={isPro ? "mt-3" : ""}><BillingPanel isPro={isPro} month={PRO_PRICE.month} year={PRO_PRICE.year} /></div>
        </section>

        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5" aria-labelledby="cmp-h">
          <h2 id="cmp-h" className="text-lg font-semibold">Free and Pro</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[26rem] text-sm">
              <thead><tr className="border-b border-[var(--line)] text-left"><th className="py-2 pr-3 font-medium text-[var(--mute)]"><span className="sr-only">Feature</span></th><th scope="col" className="px-3 py-2 font-semibold">Free</th><th scope="col" className="px-3 py-2 font-semibold text-[var(--accent)]">Pro</th></tr></thead>
              <tbody>
                {rows.map(([label, free, pro]) => (
                  <tr key={label} className="border-b border-[var(--line)] last:border-0">
                    <th scope="row" className="py-2 pr-3 text-left font-normal">{label}</th>
                    <td className="px-3 py-2 text-[var(--mute)]">{free}</td>
                    <td className="px-3 py-2 font-medium">{pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[var(--mute)]">Downgrading never deletes anything: your reports stay online, you just cannot add past the Free limits.</p>
        </section>
      </main>
    </>
  );
}
