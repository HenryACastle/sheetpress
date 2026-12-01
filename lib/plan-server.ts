import { auth } from "@clerk/nextjs/server";
import { limitsFor, PRO_PLAN_KEY, type Limits } from "./plans";
import { BILLING_LIVE } from "./site";

// Operator override for testing before billing is wired: PRO_USER_IDS="user_abc,user_def" in the server env.
const forced = () => new Set((process.env.PRO_USER_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean));

/** The signed-in user's limits. Server only: never trust a plan sent by the browser. */
export async function currentLimits(): Promise<Limits> {
  const { userId, has } = await auth();
  const pro = !!userId && (forced().has(userId) || has({ plan: PRO_PLAN_KEY }));
  const l = limitsFor(pro);
  // Until Pro is switched on (NEXT_PUBLIC_BILLING_LIVE=1) nothing a Free user could do before is taken away.
  return !BILLING_LIVE && !pro ? { ...l, hideBadge: true } : l;
}
