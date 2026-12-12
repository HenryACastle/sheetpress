import { ProBadge, UPGRADE_HREF } from "./ProLock";
import Link from "next/link";
import { mb, PRO, type Limits } from "@/lib/plans";

// Short formatting guide, collapsed by default.
export default function WorkbookTips({ limits, upgrade = false }: { limits: Limits; upgrade?: boolean }) {
  return (
    <details className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium">How to set up your workbook</summary>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[var(--mute)]">
        <li><b>Full guide:</b> <a href="/docs" target="_blank" className="text-[var(--accent)] underline">how to format and use SheetPress</a>, including the page builder (a <b>Page</b> sheet with Block, Content and Options columns) and its config codes.</li>
        <li>Each sheet becomes a tab. The first row of each sheet is the column headers.</li>
        <li><b>KPI tiles:</b> name a sheet <b>Summary</b>, <b>Overview</b>, <b>KPIs</b> or start it with <b>KPI </b>. Columns: label, value, optional note. Put one number per row.</li>
        <li><b>Line graph:</b> start a sheet name with <b>Chart </b> (for example <b>Chart Network daily</b>). The first column is the horizontal axis (dates work best), every number column becomes a line, and the table shows underneath. A much smaller series (clicks next to impressions) gets its own right-hand axis.</li>
        <li><b>Table:</b> any other sheet name. Searchable and sortable.</li>
        <li><b>Logo, colours and theme:</b> add a sheet named <b>Settings</b> with two columns, Setting and Value. Rows it understands: <b>Title</b>, <b>Subtitle</b>, <b>Logo</b> (an https:// image address), <b>Logo link</b>, <b>Accent</b> (like #ffe19f), <b>Theme</b> (light or dark), <b>Footer</b> and <b>Hide SheetPress</b> (yes). You can also set all of this per report from the Branding button on the dashboard, which overrides the sheet. The Settings sheet is not shown as a tab, and a Title here replaces the title box above.</li>
        <li><b>Who can open it:</b> Public or password, set per report under <b>Access</b> (you do not need to re-upload to change it).</li>
        <li><b>Show codes (what the public sees):</b> add a <b>Show</b> column with yes or no per row; put <b>[private]</b> after a column header (<b>Price [private]</b>) or <b>(private)</b> after a sheet name (<b>Budget (private)</b>) to hide it. Hidden data is removed before the page is sent. The editable <b>shopping list</b> template has all of this built in.</li>
        <li>A column named <b>Status</b> with values like Done, In progress or Blocked becomes colored chips with a filter bar. A column with <b>Progress</b> or <b>%</b> in its name becomes a progress bar (not rate, CTR or share columns).</li>
        <li>Full web addresses (https://...) become clickable links. Formulas work: SheetPress shows the last result Excel saved, so open and save the file in Excel once after editing. For numbers that update with your data, keep the data in an Excel Table and build the <b>Summary</b> with formulas over it (for example <b>=COUNTIF(Table1[Status],&quot;Done&quot;)</b>); the two samples are built this way.</li>
        <li>Limits ({limits.label} plan): .xlsx up to {mb(limits.maxFileBytes)}, {limits.maxSheets} sheets, {limits.maxRowsPerSheet.toLocaleString()} rows per sheet.{upgrade && limits.label === "Free" && <> <ProBadge /> Pro raises this to {mb(PRO.maxFileBytes)}, {PRO.maxSheets} sheets and {PRO.maxRowsPerSheet.toLocaleString()} rows. <Link href={UPGRADE_HREF} className="underline">See Pro</Link></>}</li>
      </ul>
    </details>
  );
}
