import assert from "node:assert/strict";
import { canAddDomain } from "../lib/domains";
import { sanitizeBranding, effectiveBrand } from "../lib/branding";
import { validateSheets } from "../lib/lists";
import { FREE, PRO, limitsFor, mb } from "../lib/plans";
import { UserError } from "../lib/report";

let pass = 0;
const t = (name: string, fn: () => void) => { fn(); pass++; console.log("PASS  " + name); };
const sheet = (rows: number, cols = 2, name = "S") => ({ name, kind: "table", headers: Array.from({ length: cols }, (_, i) => "H" + i), rows: Array.from({ length: rows }, () => Array(cols).fill("x")) });

t("limitsFor picks the plan; Pro is strictly bigger than Free on every number", () => {
  assert.equal(limitsFor(false), FREE); assert.equal(limitsFor(true), PRO);
  for (const k of ["maxReports", "maxRowsPerSheet", "maxSheets", "maxColumns", "maxFileBytes", "maxCustomDomains"] as const) assert.ok(PRO[k] > FREE[k], k);
});
t("Pro upload cap stays under Vercel's ~4.5 MB request limit", () => assert.ok(PRO.maxFileBytes <= 4 * 1024 * 1024 && mb(PRO.maxFileBytes) === "4 MB"));
t("Free cannot hide the badge: saving it is refused with an upgrade message", () => {
  assert.throws(() => sanitizeBranding({ hideBadge: true }), (e) => e instanceof UserError && /Pro plan/.test(e.message));
  assert.throws(() => sanitizeBranding({ hideBadge: true }, FREE), UserError);
});
t("Free can still save other branding; hideBadge false or missing is fine", () => {
  assert.deepEqual(sanitizeBranding({ footer: "hi", hideBadge: false }, FREE), { footer: "hi" });
});
t("Pro can hide the badge", () => assert.deepEqual(sanitizeBranding({ hideBadge: true }, PRO), { hideBadge: true }));
t("an already-saved hideBadge is not stripped at view time (it was checked when saved)", () => {
  assert.equal(effectiveBrand(undefined, { hideBadge: true })?.hideBadge, true);
});
t("row limit follows the plan in list saves", () => {
  assert.throws(() => validateSheets([sheet(1001)]), UserError);
  assert.throws(() => validateSheets([sheet(1001)], FREE), UserError);
  assert.equal(validateSheets([sheet(1001)], PRO).length, 1);
  assert.throws(() => validateSheets([sheet(20001)], PRO), UserError);
});
t("sheet and column limits follow the plan", () => {
  assert.throws(() => validateSheets(Array.from({ length: 11 }, (_, i) => sheet(1, 2, "S" + i)), FREE), UserError);
  assert.equal(validateSheets(Array.from({ length: 11 }, (_, i) => sheet(1, 2, "S" + i)), PRO).length, 11);
  assert.throws(() => validateSheets([sheet(1, 41)], FREE), UserError);
  assert.equal(validateSheets([sheet(1, 41)], PRO).length, 1);
});
t("custom domain count follows the plan", () => {
  assert.equal(canAddDomain(0), true); assert.equal(canAddDomain(2), true); assert.equal(canAddDomain(3), false); assert.equal(canAddDomain(3, FREE), false);
  assert.equal(canAddDomain(4, PRO), true); assert.equal(canAddDomain(5, PRO), false);
});
console.log(`\nplans: ${pass} passed`);
