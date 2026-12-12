"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckoutButton, SubscriptionDetailsButton, usePlans } from "@clerk/nextjs/experimental";

type Period = "month" | "annual";
const btn = "inline-block rounded-lg px-5 py-2.5 text-center font-semibold";
const primary = `${btn} bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`;

// Upgrade and billing controls. The prices come from the SheetPress constants so the page reads the same whether or not
// Clerk has loaded; the checkout itself is Clerk's drawer (Stripe underneath) opened on the `pro` plan.
export default function BillingPanel({ isPro, month, year }: { isPro: boolean; month: number; year: number }) {
  const [period, setPeriod] = useState<Period>("annual");
  const { data: plans, isLoading } = usePlans({ for: "user", pageSize: 20 });
  const pro = plans?.find((p) => p.slug === "pro");

  if (isPro) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <SubscriptionDetailsButton for="user">
          <button type="button" className={primary}>Manage billing and invoices</button>
        </SubscriptionDetailsButton>
        <p className="text-sm text-[var(--mute)]">Change your plan, update your card, download invoices or cancel. Your reports stay online if you cancel.</p>
      </div>
    );
  }

  const monthlyEquivalent = (year / 12).toFixed(2).replace(/\.00$/, "");
  const saved = month * 12 - year;
  return (
    <div>
      <div role="group" aria-label="Billing period" className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--bg)] p-1 text-sm">
        {(["annual", "month"] as const).map((p) => (
          <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)}
            className={`rounded-md px-4 py-1.5 font-medium ${period === p ? "bg-white shadow-sm" : "text-[var(--mute)]"}`}>
            {p === "annual" ? <>Yearly <span className="ml-1 text-xs font-semibold text-[var(--accent)]">save ${saved}</span></> : "Monthly"}
          </button>
        ))}
      </div>
      <p className="mt-4 text-4xl font-bold">
        ${period === "annual" ? monthlyEquivalent : month}<span className="text-base font-medium text-[var(--mute)]"> /month</span>
      </p>
      <p className="text-sm text-[var(--mute)]">{period === "annual" ? `Billed $${year} once a year. That is two months free.` : "Billed monthly. Cancel any time."}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {pro ? (
          <CheckoutButton planId={pro.id} planPeriod={period} for="user" onSubscriptionComplete={() => { window.location.assign("/app/account?welcome=pro"); }}>
            <button type="button" className={primary}>Upgrade to Pro</button>
          </CheckoutButton>
        ) : (
          // Clerk's plan list is still loading, or the plan is missing: the pricing table is the safe route to the same checkout.
          <Link href="/app/upgrade" aria-busy={isLoading} className={primary}>Upgrade to Pro</Link>
        )}
        <span className="text-xs text-[var(--mute)]">Secure checkout by Stripe. Cancel any time, your reports stay online.</span>
      </div>
    </div>
  );
}
