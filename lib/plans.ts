// Plan limits, enforced server-side. The signed-in user's plan comes from Clerk Billing (see lib/plan-server.ts);
// everything below this line is plain data so tests and pages can use it without Clerk.
export type Limits = {
  label: "Free" | "Pro";
  maxReports: number;
  maxRowsPerSheet: number;
  maxSheets: number;
  maxColumns: number;
  maxFileBytes: number;
  maxCustomDomains: number;
  /** May a report hide the "Built with SheetPress" line? Checked when the choice is saved or a workbook is read. */
  hideBadge: boolean;
};

export const FREE: Limits = {
  label: "Free",
  maxReports: 3,
  maxRowsPerSheet: 1000,
  maxSheets: 10,
  maxColumns: 40,
  maxFileBytes: 2 * 1024 * 1024,
  maxCustomDomains: 1,
  hideBadge: false,
};

// Vercel functions cap a request body at about 4.5 MB, so 4 MB is the largest upload that can work without a new upload path.
export const PRO: Limits = {
  label: "Pro",
  maxReports: 25,
  maxRowsPerSheet: 20000,
  maxSheets: 25,
  maxColumns: 100,
  maxFileBytes: 4 * 1024 * 1024,
  maxCustomDomains: 5,
  hideBadge: true,
};

export const PRO_PLAN_KEY = "pro";
export const PRO_PRICE = { month: 12, year: 120 } as const;
export const limitsFor = (isPro: boolean): Limits => (isPro ? PRO : FREE);
export const mb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;
