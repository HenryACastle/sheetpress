import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ProLock, { ProHint } from "../components/ProLock";
import WorkbookTips from "../components/WorkbookTips";
import { FREE, PRO } from "../lib/plans";

let pass = 0;
const t = (n: string, f: () => void) => { f(); pass++; console.log("PASS  " + n); };

t("ProLock shows the reason, the Pro badge and an upgrade link to the pricing page", () => {
  const m = renderToStaticMarkup(h(ProLock, { title: "More reports", note: "Pro includes 25." }));
  assert.ok(m.includes("More reports") && m.includes("Pro includes 25.") && m.includes(">Pro<"));
  assert.ok(/href="\/app\/upgrade"[^>]*>Upgrade to Pro</.test(m));
});
t("ProLock grays out and disables what it wraps (inert, not clickable, hidden from screen readers)", () => {
  const m = renderToStaticMarkup(h(ProLock, { title: "x" }, h("button", null, "Connect domain")));
  assert.ok(/<div[^>]*inert=""[^>]*aria-hidden="true"[^>]*>|<div[^>]*aria-hidden="true"[^>]*inert=""[^>]*>/.test(m), m);
  assert.ok(m.includes("opacity-50") && m.includes("pointer-events-none") && m.includes("Connect domain"));
});
t("ProLock without children renders no inert block", () => assert.ok(!renderToStaticMarkup(h(ProLock, { title: "x" })).includes("inert")));
t("ProHint links to the pricing page", () => assert.ok(renderToStaticMarkup(h(ProHint, null, "More.")).includes('href="/app/upgrade"')));
t("WorkbookTips: Free + upgrade shows what Pro raises; Pro and non-upgrade do not", () => {
  const free = renderToStaticMarkup(h(WorkbookTips, { limits: FREE, upgrade: true }));
  assert.ok(free.includes("Pro raises this to 4 MB, 25 sheets and 20,000 rows") && free.includes("/app/upgrade"));
  assert.ok(!renderToStaticMarkup(h(WorkbookTips, { limits: FREE })).includes("Pro raises"));
  assert.ok(!renderToStaticMarkup(h(WorkbookTips, { limits: PRO, upgrade: true })).includes("Pro raises"));
});
console.log(`\nprolock: ${pass} passed`);
