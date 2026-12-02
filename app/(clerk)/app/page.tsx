import { auth } from "@clerk/nextjs/server";
import AccountMenu from "@/components/AccountMenu";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import NewListButton from "@/components/NewListButton";
import ReportCard from "@/components/ReportCard";
import ReportForm from "@/components/ReportForm";
import WelcomeGuide from "@/components/WelcomeGuide";
import WorkbookTips from "@/components/WorkbookTips";
import Link from "next/link";
import ProLock from "@/components/ProLock";
import { FREE, PRO } from "@/lib/plans";
import { currentLimits } from "@/lib/plan-server";
import { BILLING_LIVE } from "@/lib/site";
import { listReports } from "@/lib/reports";
import { vercelConfigured } from "@/lib/vercel-domains";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard | SheetPress" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const { welcome } = await searchParams;
  const list = await listReports(userId);
  const firstRun = list.length === 0 || welcome === "1";
  const limits = await currentLimits();
  const full = list.length >= limits.maxReports;
  const free = limits.label === "Free";
  const nudge = BILLING_LIVE && free; // show Pro features grayed out, with a way to upgrade
  const domainsUsed = list.filter((r) => r.customDomain).length;
  return (
    <>
      <header className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <Logo /><AccountMenu />
      </header>
      <main className="mx-auto max-w-4xl space-y-8 px-4 pb-20">
        {firstRun && <WelcomeGuide greeting={welcome === "1"} limits={limits} />}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
          {firstRun ? <h2 className="text-xl font-bold">Publish a report</h2> : <h1 className="text-xl font-bold">Publish a report</h1>}
          <p className="mb-4 mt-1 text-sm text-[var(--mute)]">
            Each sheet becomes a tab. Name a sheet <b>Summary</b> for KPI tiles, start it with <b>Chart </b> for a line graph, or add a <b>Settings</b> sheet for your logo and colours. {list.length} of {limits.maxReports} {limits.label.toLowerCase()} reports used.{BILLING_LIVE && free && <> <Link href="/app/upgrade" className="underline">Upgrade to Pro</Link> for more.</>}
          </p>
          {full ? (nudge ? (
            <ProLock title="More reports" note={`You are using all ${limits.maxReports} free reports. Pro includes ${PRO.maxReports}. You can also delete a report to publish another.`}><ReportForm /></ProLock>
          ) : <p className="text-sm">You have reached the {limits.label.toLowerCase()} limit. Delete a report to publish another.</p>) : <ReportForm maxFileMb={Math.round(limits.maxFileBytes / 1048576)} proFileMb={nudge ? Math.round(PRO.maxFileBytes / 1048576) : undefined} />}
          <WorkbookTips limits={limits} upgrade={nudge} />
        </section>
        {!full && (
          <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
            <h2 className="text-xl font-bold">Start from a template</h2>
            <p className="mb-4 mt-1 text-sm text-[var(--mute)]">
              A <b>shopping list</b> you manage right here: add, edit and tick things off, choose what the public page shows, and still download or upload it as Excel.
            </p>
            <NewListButton />
          </section>
        )}
        <section>
          <h2 className="mb-3 text-lg font-semibold">Your reports</h2>
          {list.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--line)] p-6 text-center text-sm text-[var(--mute)]">Your published reports will appear here, each with its own link.</p>
          ) : (
            <ul className="space-y-3">
              {list.map((r) => <ReportCard key={r.id} r={{ ...r, updatedAt: r.updatedAt.toISOString() }} domainsEnabled={vercelConfigured()} canHideBadge={limits.hideBadge} upgrade={nudge} domainsFull={nudge && domainsUsed >= limits.maxCustomDomains} maxDomains={FREE.maxCustomDomains} proDomains={PRO.maxCustomDomains} maxFileMb={Math.round(limits.maxFileBytes / 1048576)} proFileMb={nudge ? Math.round(PRO.maxFileBytes / 1048576) : undefined} />)}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
