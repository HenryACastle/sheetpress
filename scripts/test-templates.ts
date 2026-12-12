import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseWorkbook } from "../lib/parse";

// The sample workbooks are templates: their Summary numbers are formulas over the data tables, and SheetPress shows
// each formula's saved result. This checks the saved results still agree with the data (so a hand edit that forgets to
// recalculate, or a regenerated file with a wrong cached value, fails here) and that the dates are real dates.
let pass = 0;
const t = async (n: string, f: () => Promise<void>) => { await f(); pass++; console.log("PASS  " + n); };
const load = (f: string) => parseWorkbook(readFileSync(`public/examples/${f}`));
const metric = (rows: (string | number)[][], name: string) => rows.find((r) => r[0] === name)?.[1];

async function main() {
  await t("status report: Summary numbers match the Sites and Blockers tables", async () => {
    const p = await load("q4-site-rollout.xlsx");
    const sum = p.sheets.find((s) => s.name === "Summary")!.rows, sites = p.sheets.find((s) => s.name === "Sites")!.rows, bl = p.sheets.find((s) => s.name === "Blockers")!.rows;
    assert.equal(metric(sum, "Sites live"), `${sites.filter((r) => r[2] === "Done").length} / ${sites.length}`);
    assert.equal(metric(sum, "Open blockers"), bl.filter((r) => r[3] === "Blocked").length);
    assert.equal(metric(sum, "Avg. complete"), `${Math.round((sites.reduce((n, r) => n + Number(r[5]), 0) / sites.length) * 100)}%`);
  });
  await t("team directory: Summary numbers match the People table; start dates are real dates", async () => {
    const p = await load("team-directory.xlsx");
    const sum = p.sheets.find((s) => s.name === "Summary")!.rows, ppl = p.sheets.find((s) => s.name === "People")!.rows;
    assert.equal(metric(sum, "Headcount"), ppl.length);
    assert.equal(metric(sum, "Teams"), new Set(ppl.map((r) => r[2])).size);
    assert.equal(metric(sum, "Locations"), new Set(ppl.map((r) => r[3])).size);
    assert.ok(ppl.every((r) => /^\d{4}-\d{2}-\d{2}$/.test(String(r[5]))), "every start date is a real date");
    // the saved result is as of the day the template was built; it is allowed to be stale, but must match that year
    assert.equal(metric(sum, "Joined this year"), ppl.filter((r) => String(r[5]).startsWith("2026")).length);
  });
  console.log(`\ntemplates: ${pass} passed`);
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
