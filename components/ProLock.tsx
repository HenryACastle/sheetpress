import Link from "next/link";
import type { ReactNode } from "react";

export const UPGRADE_HREF = "/app/upgrade";

export function ProBadge() {
  return <span className="rounded bg-[var(--accent-tint)] px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--accent)]">Pro</span>;
}

/**
 * A Pro-only feature shown the way a Free user should meet it: visible, grayed out and not usable, with the reason
 * and a link to upgrade, so nobody finds the limit by hitting an error. Pass what the feature looks like as children
 * (it is made inert, so it cannot be focused or clicked). Callers decide when to show it (Free plan, billing live).
 */
export default function ProLock({ title, note, children, className = "" }: { title: string; note?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div data-pro-lock className={`rounded-lg border border-dashed border-[var(--line)] bg-[var(--bg)] p-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <ProBadge />
        <span className="text-sm font-medium">{title}</span>
        <Link href={UPGRADE_HREF} className="ml-auto text-sm font-semibold text-[var(--accent)] underline">Upgrade to Pro</Link>
      </div>
      {note && <p className="mt-1 text-xs text-[var(--mute)]">{note}</p>}
      {children && <div inert aria-hidden="true" className="pointer-events-none mt-2 select-none opacity-50 grayscale">{children}</div>}
    </div>
  );
}

/** One quiet line for a smaller limit, for example under a file picker. */
export function ProHint({ children }: { children: ReactNode }) {
  return (
    <p className="mt-1 text-xs text-[var(--mute)]">
      <ProBadge /> {children} <Link href={UPGRADE_HREF} className="underline">See Pro</Link>
    </p>
  );
}
