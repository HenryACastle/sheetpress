import { PricingTable } from "@clerk/nextjs";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import AccountMenu from "@/components/AccountMenu";
import Logo from "@/components/Logo";
import { currentLimits } from "@/lib/plan-server";
import { PRO, PRO_PRICE, mb } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const metadata = { title: "Upgrade | SheetPress", robots: { index: false } };

export default async function Upgrade() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const limits = await currentLimits();
  return (
    <>
      <header className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4"><Logo /><AccountMenu /></header>
      <main className="mx-auto max-w-4xl space-y-8 px-4 pb-20">
        <div>
          <Link href="/app" className="text-sm text-[var(--mute)] underline">Back to dashboard</Link>
          <h1 className="mt-2 text-2xl font-bold">{limits.label === "Pro" ? "You are on Pro" : "Upgrade to Pro"}</h1>
          <p className="mt-1 text-sm text-[var(--mute)]">
            Pro is ${PRO_PRICE.month} a month or ${PRO_PRICE.year} a year: up to {PRO.maxReports} reports, {PRO.maxRowsPerSheet.toLocaleString()} rows per sheet, files up to {mb(PRO.maxFileBytes)}, {PRO.maxCustomDomains} custom domains, and no &ldquo;Built with SheetPress&rdquo; line. You can cancel any time and your reports stay online; going back to Free only limits what you can add.
          </p>
        </div>
        <PricingTable />
      </main>
    </>
  );
}
