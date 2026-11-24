// Checks docs/ecss/SUM.md against task T-008. Usage: node tests/scripts/t008/check-sum.cjs [path]
// Prints OK and exits 0 when every check passes; otherwise prints one FAIL line per failed check and exits 1.
const fs = require("fs");
const file = process.argv[2] || "docs/ecss/SUM.md";
const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const lines = text.split("\n");
const failures = [];
const fail = (msg) => failures.push(msg);

// 1. Headings: exactly the skeleton's, in the same order.
const expectedHeadings = [
  "# Software User Manual (SUM)",
  "## Change Log", "## How This Document Is Maintained",
  "## 1 Introduction", "## 2 Applicable and Reference Documents",
  "## 3 Terms, Definitions and Abbreviated Terms", "## 4 Conventions",
  "## 5 Purpose of the Software", "## 6 External View of the Software",
  "## 7 Operations Environment", "### 7.1 General", "### 7.2 Hardware configuration",
  "### 7.3 Software configuration", "### 7.4 Operational constraints",
  "## 8 Operations Basics",
  "## 9 Operations Manual", "### 9.1 General", "### 9.2 Set-up and initialisation",
  "### 9.3 Getting started", "### 9.4 Access", "### 9.5 Normal operations",
  "### 9.6 Normal termination", "### 9.7 Error conditions", "### 9.8 Recover runs",
  "### 9.9 Secure installation and operation",
  "## 10 Reference Manual", "### 10.1 Introduction", "### 10.2 Help method",
  "### 10.3 Screen definitions and operations", "### 10.4 Commands and operations",
  "### 10.5 Error messages",
  "## 11 Tutorial", "### 11.1 Introduction", "### 11.2 Getting started",
  "### 11.3 Using the software on a typical task",
  "## 12 Analytical Index",
];
let inFence = false;
const headings = [];
lines.forEach((l, i) => {
  if (l.startsWith("```")) inFence = !inFence;
  if (!inFence && /^#{1,6} /.test(l)) headings.push({ title: l.trimEnd(), index: i });
});
const actual = headings.map((h) => h.title);
if (JSON.stringify(actual) !== JSON.stringify(expectedHeadings)) {
  fail("headings differ from the skeleton: got " + JSON.stringify(actual));
}

// Body of a section: lines between its heading and the next heading.
function body(title) {
  const k = headings.findIndex((h) => h.title === title);
  if (k < 0) return null;
  const end = k + 1 < headings.length ? headings[k + 1].index : lines.length;
  return lines.slice(headings[k].index + 1, end).filter((l) => l.trim() !== "");
}

// 2. Header and change log.
for (const row of ["| Issue / Revision | 1 / 0 |", "| Baseline | T-007 |", "| Owner | Codex |",
  "| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |"]) {
  if (!lines.includes(row)) fail("missing line: " + row);
}
if (!lines.some((l) => /^\| 1 \/ 0 \| \d{4}-\d{2}-\d{2} \| T-007 \| .+ \|$/.test(l))) {
  fail("missing Change Log line: | 1 / 0 | <date> | T-007 | <change> |");
}
const dateRow = lines.find((l) => l.startsWith("| Date | "));
const logRow = lines.find((l) => l.startsWith("| 1 / 0 | "));
if (!dateRow || !logRow || dateRow.split("|")[2].trim() !== logRow.split("|")[2].trim()) {
  fail("the Date row does not equal the date of the 1 / 0 Change Log line");
}

// 3. Maintenance section unchanged.
const maintained = [
  "- Updated by Codex through a dedicated task in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last development task the update covers.",
  "- It describes only what the user can see and do at the Baseline.",
  "- This manual is a constituent of the DDF (`docs/ecss/DDF.md`).",
  "- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.",
];
if (JSON.stringify(body("## How This Document Is Maintained")) !== JSON.stringify(maintained)) {
  fail("section How This Document Is Maintained was changed");
}

// 4. Not applicable sections.
const notApplicable = ["### 9.8 Recover runs", "### 10.2 Help method", "## 12 Analytical Index"];
for (const t of notApplicable.slice(0, 2)) {
  const b = body(t);
  if (!b || b.length !== 1 || !b[0].startsWith("Not applicable: ")) {
    fail(t + ": must hold exactly one line starting with 'Not applicable: '");
  }
}
const index = body("## 12 Analytical Index");
if (JSON.stringify(index) !== JSON.stringify(["Not applicable while this manual is shorter than 40 pages (ECSS-E-ST-40C Rev.1, H.2.1 <12>)."])) {
  fail("## 12 Analytical Index was changed");
}
const hw = body("### 7.2 Hardware configuration") || [];
if (!hw.some((l) => l.includes("The configuration of FPGAs: Not applicable, the product runs on general-purpose computers."))) {
  fail("### 7.2 Hardware configuration: the FPGA line was removed");
}

// 5. Every other leaf section has content that is not a Not applicable line.
const parents = ["# Software User Manual (SUM)", "## 7 Operations Environment", "## 9 Operations Manual",
  "## 10 Reference Manual", "## 11 Tutorial"];
for (const t of expectedHeadings) {
  if (parents.includes(t) || notApplicable.includes(t)) continue;
  const b = body(t);
  if (!b || b.length === 0) fail(t + ": empty");
  else if (b.every((l) => l.startsWith("Not applicable"))) fail(t + ": only Not applicable");
}

// 6. Required and forbidden strings.
for (const s of ["npm.cmd install", "npm.cmd start", "npm start", "http://127.0.0.1:3000", "http://localhost:3000",
  "Requirements Reviewer", "Download template", "requirements-template-v1.xlsx", "Verification Method",
  "template_version", "_meta", "Forbidden", "Node.js 24", "npm 11", "Ctrl+C",
  "Uploading a requirements file and reviewing it are not available at this Baseline."]) {
  if (!text.includes(s)) fail("missing text: " + s);
}
for (const s of ["Pending", "ANTHROPIC_API_KEY", "REVIEWER_FAKE_AI", "next dev", "npm run dev", "-reviewed", "Score (%)"]) {
  if (text.includes(s)) fail("forbidden text present: " + s);
}

if (failures.length) { for (const f of failures) console.log("FAIL " + f); process.exit(1); }
console.log("OK");
