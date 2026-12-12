#!/usr/bin/env python3
"""Builds the two sample workbooks that double as templates: an Excel Table of data plus a Summary sheet whose numbers
are formulas over that table. Each formula carries its last result (SheetPress shows the saved result, it does not
recalculate), so edit the table in Excel, save, and re-upload to see the numbers move.

Run: python3 scripts/make-formula-templates.py <demo.json> <outdir>
  demo.json: {"rollout": [sheet...], "directory": [sheet...]} as dumped from scripts/demo-data.ts (rows only are used).
Python standard library only. Outputs q4-site-rollout.xlsx and team-directory.xlsx."""
import json, sys, zipfile
from datetime import date
from xml.sax.saxutils import escape

TODAY = date(2026, 12, 12)  # the "this year" the saved results were computed for (refresh when regenerating)


def col(i):  # 0 -> A
    s = ""
    i += 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def serial(d):  # Excel 1900 date system
    return (d - date(1899, 12, 30)).days


class Book:
    def __init__(self):
        self.sheets = []  # (name, rows, table, widths)
        self.strings, self.sidx = [], {}

    def s(self, text):
        if text not in self.sidx:
            self.sidx[text] = len(self.strings)
            self.strings.append(text)
        return self.sidx[text]

    def add(self, name, rows, table=None, widths=None):
        self.sheets.append((name, rows, table, widths or []))

    def cell(self, r, c, v):
        ref = f"{col(c)}{r}"
        if isinstance(v, dict):  # formula with its saved result
            f, val, style = escape(v["f"]), v["v"], v.get("s", 0)
            sa = f' s="{style}"' if style else ""
            if isinstance(val, str):
                return f'<c r="{ref}"{sa} t="str"><f>{f}</f><v>{escape(val)}</v></c>'
            return f'<c r="{ref}"{sa}><f>{f}</f><v>{val}</v></c>'
        if isinstance(v, tuple):  # (value, style)
            v, st = v
            return f'<c r="{ref}" s="{st}"><v>{v}</v></c>'
        if v is None or v == "":
            return ""
        if isinstance(v, str):
            return f'<c r="{ref}" t="s"><v>{self.s(v)}</v></c>'
        return f'<c r="{ref}"><v>{v}</v></c>'

    def save(self, path):
        n = len(self.sheets)
        tables = [t for (_, _, t, _) in self.sheets if t]
        with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
            ct = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>']
            ct += [f'<Override PartName="/xl/worksheets/sheet{i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(n)]
            ct += [f'<Override PartName="/xl/tables/table{i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>' for i in range(len(tables))]
            z.writestr("[Content_Types].xml", "".join(ct) + "</Types>")
            z.writestr("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
            z.writestr("xl/workbook.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + "".join(f'<sheet name="{escape(nm)}" sheetId="{i+1}" r:id="rId{i+1}"/>' for i, (nm, _, _, _) in enumerate(self.sheets)) + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>')
            rels = "".join(f'<Relationship Id="rId{i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i+1}.xml"/>' for i in range(n))
            rels += f'<Relationship Id="rId{n+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId{n+2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>'
            z.writestr("xl/_rels/workbook.xml.rels", f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{rels}</Relationships>')
            z.writestr("xl/styles.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>')
            ti = 0
            for i, (nm, rows, table, widths) in enumerate(self.sheets):
                xml = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">']
                if widths:
                    xml.append("<cols>" + "".join(f'<col min="{k+1}" max="{k+1}" width="{w}" customWidth="1"/>' for k, w in enumerate(widths)) + "</cols>")
                xml.append("<sheetData>")
                for r, row in enumerate(rows, 1):
                    cells = "".join(self.cell(r, c, v) for c, v in enumerate(row))
                    xml.append(f'<row r="{r}">{cells}</row>')
                xml.append("</sheetData>")
                if table:
                    ti += 1
                    xml.append('<tableParts count="1"><tablePart r:id="rId1"/></tableParts>')
                    z.writestr(f"xl/worksheets/_rels/sheet{i+1}.xml.rels", f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table{ti}.xml"/></Relationships>')
                    last = len(rows)
                    ref = f"A1:{col(len(rows[0]) - 1)}{last}"
                    cols_xml = "".join(f'<tableColumn id="{k+1}" name="{escape(h)}"/>' for k, h in enumerate(rows[0]))
                    z.writestr(f"xl/tables/table{ti}.xml", f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="{ti}" name="{table}" displayName="{table}" ref="{ref}" totalsRowShown="0"><autoFilter ref="{ref}"/><tableColumns count="{len(rows[0])}">{cols_xml}</tableColumns><tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/></table>')
                xml.append("</worksheet>")
                z.writestr(f"xl/worksheets/sheet{i+1}.xml", "".join(xml))
            z.writestr("xl/sharedStrings.xml", f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="{len(self.strings)}" uniqueCount="{len(self.strings)}">' + "".join(f'<si><t xml:space="preserve">{escape(t)}</t></si>' for t in self.strings) + "</sst>")


def main(demo_path, outdir):
    d = json.load(open(demo_path))

    # ---- Status report: Sites + Blockers tables, Summary formulas over them
    sites = d["rollout"][1]["rows"]
    blockers = d["rollout"][2]["rows"]
    live = sum(1 for r in sites if r[2] == "Done")
    avg = sum(r[5] for r in sites) / len(sites)
    b = Book()
    b.add("Summary", [
        ["Metric", "Value", "Note"],
        ["Sites live", {"f": 'COUNTIF(Sites[Launch],"Done")&" / "&COUNTA(Sites[Site])', "v": f"{live} / {len(sites)}"}, "launch status = Done"],
        ["Open blockers", {"f": 'COUNTIF(Blockers[Status],"Blocked")', "v": sum(1 for r in blockers if r[3] == "Blocked")}, "see the Blockers tab"],
        ["Avg. complete", {"f": 'TEXT(AVERAGE(Sites[Progress %]),"0%")', "v": f"{round(avg * 100)}%"}, "launch + SEO"],
        ["Next milestone", "Holiday pages live", "Dec 1"],
    ], widths=[22, 22, 36])
    b.add("Sites", [["City", "Site", "Launch", "SEO fixes", "Owner", "Progress %"]] + [r[:5] + [(r[5], 3)] for r in sites], table="Sites", widths=[16, 34, 14, 14, 10, 12])
    b.add("Blockers", [["Site", "Issue", "Owner", "Status"]] + blockers, table="Blockers", widths=[16, 34, 10, 12])
    b.save(f"{outdir}/q4-site-rollout.xlsx")

    # ---- Team directory: People table, Summary formulas over it (Excel 365 functions UNIQUE and TEXTJOIN)
    people = d["directory"][1]["rows"]
    # two recent joiners so "Joined this year" shows a real number (as in the version Henry built by hand)
    for r in people:
        r[5] = {"Daniel Okafor": "2026-08-02", "Sofia Alvarez": "2026-01-23"}.get(r[0], r[5])
    teams = list(dict.fromkeys(r[2] for r in people))
    locs = list(dict.fromkeys(r[3] for r in people))
    this_year = sum(1 for r in people if r[5].startswith(str(TODAY.year)))
    rows = [["Name", "Role", "Team", "Location", "Profile", "Start date"]]
    for r in people:
        y, m, dd = map(int, r[5].split("-"))
        rows.append(r[:5] + [(serial(date(y, m, dd)), 2)])
    b = Book()
    b.add("Summary", [
        ["Metric", "Value", "Note"],
        ["Headcount", {"f": "COUNTA(Table1[Name])", "v": len(people)}, "all teams"],
        ["Teams", {"f": "COUNTA(_xlfn.UNIQUE((Table1[Team])))", "v": len(teams)}, {"f": '_xlfn.TEXTJOIN(", ",TRUE,_xlfn.UNIQUE((Table1[Team])))', "v": ", ".join(teams)}],
        ["Locations", {"f": "COUNTA(_xlfn.UNIQUE((Table1[Location])))", "v": len(locs)}, {"f": '_xlfn.TEXTJOIN(", ",TRUE,_xlfn.UNIQUE((Table1[Location])))', "v": ", ".join(locs)}],
        ["Joined this year", {"f": 'COUNTIFS(Table1[Start date],">="&DATE(YEAR(TODAY()),1,1),Table1[Start date],"<="&DATE(YEAR(TODAY()),12,31))', "v": this_year}, "start date in the current year"],
    ], widths=[22, 12, 48])
    b.add("People", rows, table="Table1", widths=[18, 22, 14, 12, 42, 12])
    b.save(f"{outdir}/team-directory.xlsx")
    print("wrote q4-site-rollout.xlsx and team-directory.xlsx")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
