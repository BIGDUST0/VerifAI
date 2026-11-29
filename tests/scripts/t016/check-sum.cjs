// Checks docs/ecss/SUM.md against task T-016 (Baseline T-015). Usage: node tests/scripts/t016/check-sum.cjs [path]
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

// Body of a section: non-empty lines between its heading and the next heading.
function body(title) {
  const k = headings.findIndex((h) => h.title === title);
  if (k < 0) return null;
  const end = k + 1 < headings.length ? headings[k + 1].index : lines.length;
  return lines.slice(headings[k].index + 1, end).filter((l) => l.trim() !== "");
}

// 2. Header and change log.
for (const row of ["| Issue / Revision | 2 / 0 |", "| Baseline | T-015 |", "| Owner | Codex |",
  "| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |",
  "| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: what the user can see and do at T-007 |"]) {
  if (!lines.includes(row)) fail("missing line: " + row);
}
const newLog = /^\| 2 \/ 0 \| (\d{4}-\d{2}-\d{2}) \| T-015 \| Documentation batch 2: the template gains the `Traceability` column \|$/;
const logRow = lines.find((l) => newLog.test(l));
if (!logRow) fail("missing Change Log line: | 2 / 0 | <date> | T-015 | Documentation batch 2: the template gains the `Traceability` column |");
const dateRow = lines.find((l) => l.startsWith("| Date | "));
if (!dateRow || !logRow || dateRow.split("|")[2].trim() !== logRow.match(newLog)[1]) {
  fail("the Date row does not equal the date of the 2 / 0 Change Log line");
}
const logLines = lines.filter((l) => /^\| \d+ \/ \d+ \| /.test(l));
if (logLines.length !== 3) fail("the Change Log must hold exactly 3 lines, found " + logLines.length);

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

// 4. Not applicable sections, unchanged since T-008.
const fixed = {
  "### 9.8 Recover runs": ["Not applicable: at this Baseline the application runs no operation that can be interrupted and resumed."],
  "### 10.2 Help method": ["Not applicable: the application has no help function."],
  "## 12 Analytical Index": ["Not applicable while this manual is shorter than 40 pages (ECSS-E-ST-40C Rev.1, H.2.1 <12>)."],
};
for (const [t, expected] of Object.entries(fixed)) {
  if (JSON.stringify(body(t)) !== JSON.stringify(expected)) fail(t + ": must hold exactly " + JSON.stringify(expected));
}
const hw = body("### 7.2 Hardware configuration") || [];
if (!hw.some((l) => l.includes("The configuration of FPGAs: Not applicable, the product runs on general-purpose computers."))) {
  fail("### 7.2 Hardware configuration: the FPGA line was removed");
}

// 5. Every other leaf section has content that is not a Not applicable line.
const parents = ["# Software User Manual (SUM)", "## 7 Operations Environment", "## 9 Operations Manual",
  "## 10 Reference Manual", "## 11 Tutorial"];
for (const t of expectedHeadings) {
  if (parents.includes(t) || t in fixed) continue;
  const b = body(t);
  if (!b || b.length === 0) fail(t + ": empty");
  else if (b.every((l) => l.startsWith("Not applicable"))) fail(t + ": only Not applicable");
}

// 6. The Traceability column where the template is described.
for (const t of ["## 6 External View of the Software", "### 11.3 Using the software on a typical task"]) {
  const b = (body(t) || []).join("\n");
  if (!b.includes("D1") || !b.includes("Traceability")) fail(t + ": must name cell D1 and Traceability");
}
const six = (body("## 6 External View of the Software") || []).join("\n");
if (!six.includes("the IDs of the customer requirements that the requirement derives from")) {
  fail("## 6 External View of the Software: missing the meaning of the Traceability column");
}

// 7. The Baseline: T-007 only in the 1 / 0 Change Log line; T-015 in sections 1 and 2.
lines.forEach((l, i) => {
  if (l.includes("T-007") && !l.startsWith("| 1 / 0 | ")) fail("line " + (i + 1) + " still names T-007");
});
for (const t of ["## 1 Introduction", "## 2 Applicable and Reference Documents"]) {
  if (!(body(t) || []).join("\n").includes("T-015")) fail(t + ": must name Baseline T-015");
}

// 8. Required and forbidden strings.
for (const s of ["npm.cmd install", "npm.cmd start", "npm start", "http://127.0.0.1:3000", "http://localhost:3000",
  "Requirements Reviewer", "Download template", "requirements-template-v1.xlsx", "Verification Method",
  "Traceability", "template_version", "_meta", "Forbidden", "EADDRINUSE", "Node.js 24", "npm 11", "Ctrl+C",
  "Uploading a requirements file and reviewing it are not available at this Baseline."]) {
  if (!text.includes(s)) fail("missing text: " + s);
}
for (const s of ["Pending", "ANTHROPIC", "Anthropic", "REVIEWER_FAKE_AI", ".env.local", "verdict", "data/",
  "next dev", "npm run dev", "-reviewed", "Score (%)", "V1.1", "TBD"]) {
  if (text.includes(s)) fail("forbidden text present: " + s);
}

if (failures.length) { for (const f of failures) console.log("FAIL " + f); process.exit(1); }
console.log("OK");
