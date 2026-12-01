import assert from "node:assert/strict";
import writeXlsxFile from "write-excel-file/node";
import { buildFromForm } from "../lib/form";
import { parseWorkbook } from "../lib/parse";
import { FREE, PRO } from "../lib/plans";
import { UserError } from "../lib/report";

const cells = (rows: (string | number)[][]) => rows.map((r) => r.map((v) => ({ value: v })));
async function book(sheets: { sheet: string; rows: (string | number)[][] }[]) {
  const dir = (await import("node:os")).tmpdir() + "/sp-plans-" + process.pid + ".xlsx";
  await writeXlsxFile(sheets.map((s) => ({ sheet: s.sheet, data: cells(s.rows) })) as never).toFile(dir);
  return (await import("node:fs")).readFileSync(dir);
}
const rows = (n: number) => [["A", "B"], ...Array.from({ length: n }, (_, i) => [`r${i}`, i])];
let pass = 0;
const t = async (n: string, f: () => Promise<void>) => { await f(); pass++; console.log("PASS  " + n); };

async function main() {
  const settings = [["Setting", "Value"], ["Title", "T"], ["Hide SheetPress", "yes"], ["Footer", "f"]];
  await t("workbook 'Hide SheetPress' is ignored on Free (other settings kept)", async () => {
    const p = await parseWorkbook(await book([{ sheet: "Data", rows: rows(2) }, { sheet: "Settings", rows: settings }]), FREE);
    assert.equal(p.brand?.hideBadge, undefined); assert.equal(p.brand?.footer, "f"); assert.equal(p.title, "T");
  });
  await t("default limits are Free (callers that pass none stay safe)", async () => {
    const p = await parseWorkbook(await book([{ sheet: "Data", rows: rows(2) }, { sheet: "Settings", rows: settings }]));
    assert.equal(p.brand?.hideBadge, undefined);
  });
  await t("workbook 'Hide SheetPress' counts on Pro", async () => {
    const p = await parseWorkbook(await book([{ sheet: "Data", rows: rows(2) }, { sheet: "Settings", rows: settings }]), PRO);
    assert.equal(p.brand?.hideBadge, true);
  });
  await t("a Settings sheet with only the hide row leaves no empty brand on Free", async () => {
    const p = await parseWorkbook(await book([{ sheet: "Data", rows: rows(2) }, { sheet: "Settings", rows: [["Setting", "Value"], ["Hide SheetPress", "yes"]] }]), FREE);
    assert.equal(p.brand, undefined);
  });
  await t("1,001 rows: refused on Free with a Free message, accepted on Pro", async () => {
    const b = await book([{ sheet: "Data", rows: rows(1001) }]);
    await assert.rejects(() => parseWorkbook(b, FREE), (e) => e instanceof UserError && /Free reports are limited to 1000/.test(e.message));
    assert.equal((await parseWorkbook(b, PRO)).sheets[0].rows.length, 1001);
  });
  await t("Pro still has a ceiling (20,001 rows refused with a Pro message)", async () => {
    const b = await book([{ sheet: "Data", rows: rows(20001) }]);
    await assert.rejects(() => parseWorkbook(b, PRO), (e) => e instanceof UserError && /Pro reports are limited to 20000/.test(e.message));
  });
  await t("11 sheets: refused on Free, accepted on Pro", async () => {
    const b = await book(Array.from({ length: 11 }, (_, i) => ({ sheet: "S" + i, rows: rows(1) })));
    await assert.rejects(() => parseWorkbook(b, FREE), UserError);
    assert.equal((await parseWorkbook(b, PRO)).sheets.length, 11);
  });
  await t("file size: 3 MB refused on Free, accepted on Pro; 5 MB refused on Pro", async () => {
    const mk = (n: number) => { const f = new FormData(); f.set("title", "T"); f.set("file", new File([new Uint8Array(n)], "a.xlsx")); return f; };
    await assert.rejects(() => buildFromForm(mk(3 * 1024 * 1024), true, FREE), (e) => e instanceof UserError && /Free reports are limited to 2 MB/.test(e.message));
    await assert.rejects(() => buildFromForm(mk(3 * 1024 * 1024), true, PRO), (e) => e instanceof UserError && !/too large/.test(e.message)); // passes the size gate, then fails as not a workbook
    await assert.rejects(() => buildFromForm(mk(5 * 1024 * 1024), true, PRO), (e) => e instanceof UserError && /Pro reports are limited to 4 MB/.test(e.message));
  });
  console.log(`\nplans-parse: ${pass} passed`);
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
