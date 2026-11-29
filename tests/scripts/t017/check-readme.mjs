// T-017 check: README.md against docs/specs/2026-11-29-readme-design.md.
// Run from the repository root: node tests/scripts/t017/check-readme.mjs [file]
// Prints one "FAIL <reason>" line per failed check and exits 1, or prints "OK" and exits 0.
import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

const file = process.argv[2] ?? "README.md";
const fails = [];
const fail = (msg) => fails.push(msg);

if (!fs.existsSync(file)) {
  console.log("FAIL README.md does not exist");
  process.exit(1);
}

const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const lines = text.split("\n");

// ---- Parse: headings, sections, fenced blocks (fenced lines are never headings) ----
const h1 = [];
const h2 = [];
const allHeadings = [];
const sections = new Map([["(top)", []]]);
const mermaidBlocks = [];
let section = "(top)";
let inFence = false;
let fenceLang = "";
let fenceBuf = [];
const prose = []; // lines outside fences, for link and forbidden-text checks

for (const line of lines) {
  const fence = line.match(/^\s*(```|~~~)\s*([\w-]*)\s*$/);
  if (fence) {
    if (!inFence) {
      inFence = true;
      fenceLang = fence[2];
      fenceBuf = [];
    } else {
      if (fenceLang === "mermaid") mermaidBlocks.push({ section, src: fenceBuf.join("\n") });
      inFence = false;
    }
    sections.get(section).push(line);
    continue;
  }
  if (inFence) {
    fenceBuf.push(line);
    sections.get(section).push(line);
    continue;
  }
  prose.push(line);
  const h = line.match(/^(#{1,6}) (.+?)\s*#*\s*$/);
  if (h) {
    allHeadings.push(h[2]);
    if (h[1] === "#") h1.push(h[2]);
    if (h[1] === "##") {
      h2.push(h[2]);
      section = h[2];
      if (!sections.has(section)) sections.set(section, []);
      continue;
    }
  }
  sections.get(section).push(line);
}
if (inFence) fail("a fenced code block is not closed");

const sectionText = (name) => (sections.get(name) ?? []).join("\n");

// ---- Headings ----
const EXPECTED_H2 = [
  "The problem",
  "What it does",
  "Example",
  "How the review works",
  "The checklist",
  "Design principles",
  "Architecture",
  "Roadmap",
  "How it was built",
  "Getting started",
  "Repository layout",
  "Acknowledgements",
];
if (h1.length !== 1 || h1[0] !== "Requirements Reviewer")
  fail(`level-1 headings are ${JSON.stringify(h1)}, expected ["Requirements Reviewer"]`);
if (JSON.stringify(h2) !== JSON.stringify(EXPECTED_H2))
  fail(`level-2 headings are ${JSON.stringify(h2)}, expected ${JSON.stringify(EXPECTED_H2)}`);
for (const name of EXPECTED_H2) {
  if (sections.has(name) && !sectionText(name).trim()) fail(`section "${name}" is empty`);
}

// ---- Header: subtitle and badges ----
const top = sectionText("(top)");
if (!top.includes("AI-assisted review of technical requirements against ECSS-E-ST-10-06C"))
  fail("the header lacks the subtitle");
for (const alt of ["Status: V1 in development", "TypeScript", "Next.js", "Claude API", "Vitest"]) {
  const esc = alt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!new RegExp(`!\\[${esc}\\]\\(https://img\\.shields\\.io/badge/[^)\\s]+\\)`).test(top))
    fail(`the header lacks the shields.io badge "${alt}"`);
}

// ---- Required content per section ----
function requireIn(name, strings, { caseInsensitive = false } = {}) {
  const body = sectionText(name);
  const hay = caseInsensitive ? body.toLowerCase() : body;
  for (const s of strings) {
    if (!hay.includes(caseInsensitive ? s.toLowerCase() : s)) fail(`section "${name}" lacks "${s}"`);
  }
}
function requireRow(name, pattern, label) {
  const rows = (sections.get(name) ?? []).filter((l) => l.trim().startsWith("|"));
  if (!rows.some((l) => pattern.test(l))) fail(`section "${name}" lacks the table row ${label}`);
}

requireIn("What it does", [
  "ECSS-E-ST-10-06C",
  "ECSS-E-ST-10-03C Rev.1",
  "RED",
  "YELLOW",
  "GREEN",
  "In development",
  "Designed",
  "Planned",
]);
requireIn(
  "What it does",
  ["test case", "test procedure", "consolidated", "functional architecture", "traceability", "verification method"],
  { caseInsensitive: true },
);

const ORIGINAL = "The software should send the housekeeping data in a quick way and store it as far as possible.";
const SPLIT_1 =
  "The software shall transmit each housekeeping telemetry packet to the ground segment within [TBD: maximum latency] of its generation.";
const SPLIT_2 = "The software shall store each housekeeping telemetry packet in the on-board mass memory.";
requireIn("Example", [
  "CUS-012",
  "CUS-013",
  "The instrument shall provide housekeeping telemetry to the ground segment.",
  ORIGINAL,
  "SW-042.1",
  "SW-042.2",
  SPLIT_1,
  SPLIT_2,
  "36%",
  "RED",
  "| Check | Result | Finding |",
  "Objective",
  "Preconditions",
  "Steps",
  "Pass criteria",
  "Planned",
]);
requireIn("Example", ["illustrative"], { caseInsensitive: true });
const EXAMPLE_RESULTS = {
  C1: "FAIL", C2: "FAIL", C3: "PASS", A1: "FAIL", A2: "FAIL", A3: "FAIL",
  A4: "PASS", A5: "FAIL", A6: "N/A", A7: "PASS", A8: "FAIL", S1: "PASS",
};
for (const [code, result] of Object.entries(EXAMPLE_RESULTS)) {
  const r = result.replace("/", "\\/");
  requireRow("Example", new RegExp(`^\\s*\\|\\s*${code}\\s*\\|\\s*${r}\\s*\\|`), `"| ${code} | ${result} |"`);
}
requireRow("Example", /^\s*\|\s*C2\s*\|\s*FAIL\s*\|.*quick.*as far as possible/, `"| C2 | FAIL |" naming "quick" and "as far as possible"`);
requireRow("Example", /^\s*\|\s*CUS-012\s*\|\s*SW-042\.1, SW-042\.2\s*\|/, `"| CUS-012 | SW-042.1, SW-042.2 |"`);
requireRow("Example", /^\s*\|\s*CUS-013\s*\|\s*\*not covered\*\s*\|/, `"| CUS-013 | *not covered* |"`);

requireIn("How the review works", ["C1", "C3", "A1", "A8", "S1", "10", "NOT EVALUATED", "In development"]);
requireIn("How the review works", ["verdict memory"], { caseInsensitive: true });

const CLAUSES = {
  C1: "8.3.2a", C2: "8.3.3", C3: "8.2.9a", A1: "8.2.1a", A2: "8.2.4", A3: "8.2.7",
  A4: "8.2.8", A5: "8.2.9a", A6: "8.2.10", A7: "8.3.1", A8: "ECSS-E-ST-10-02C", S1: "Project rule",
};
for (const [code, clause] of Object.entries(CLAUSES)) {
  const c = clause.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  requireRow("The checklist", new RegExp(`^\\s*\\|\\s*${code}\\s*\\|.*${c}`), `for ${code} citing "${clause}"`);
}
requireIn("The checklist", ["60", "84", "85", "N/A", "NOT EVALUATED", "RED", "YELLOW", "GREEN"]);

requireIn("Design principles", ["127.0.0.1"]);
requireIn("Design principles", ["untrusted"], { caseInsensitive: true });

requireIn("Architecture", ["reviewRequirements", "src/template", "src/checks", "src/review"]);
requireIn("Architecture", ["fake"], { caseInsensitive: true });

requireRow("Roadmap", /^\s*\|\s*V1\s*\|.*In development/, `"| V1 |" with "In development"`);
requireRow("Roadmap", /^\s*\|\s*V1\.1\s*\|.*Designed/, `"| V1.1 |" with "Designed"`);
requireRow("Roadmap", /^\s*\|\s*V1\.2\s*\|.*Planned/, `"| V1.2 |" with "Planned"`);
requireRow("Roadmap", /^\s*\|\s*V2\s*\|.*Planned/, `"| V2 |" with "Planned"`);

requireIn("How it was built", ["Built entirely by AI agents, under a spec-driven, reviewed, ECSS-documented workflow"]);

requireIn("Getting started", [
  "Node.js 24",
  "npm 11",
  "ANTHROPIC_API_KEY",
  ".env.local",
  "npm install",
  "npm start",
  "npm.cmd start",
  "npm test",
  "http://127.0.0.1:3000",
  "> [!NOTE]",
  "V1 is under development: today the application serves the requirements template; uploading and reviewing requirements are not available yet.",
]);

requireIn("Repository layout", ["src/", "tests/", "docs/", "ECSS-standard-docs/", ".claude/", ".agents/", ".codex/"]);

// ---- Links ----
const links = []; // { section, target }
{
  let sec = "(top)";
  let fenced = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const h = line.match(/^## (.+?)\s*$/);
    if (h) sec = h[1];
    for (const m of line.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) links.push({ section: sec, target: m[1] });
    for (const m of line.matchAll(/href="([^"]+)"/g)) links.push({ section: sec, target: m[1] });
  }
}
function slug(heading) {
  return heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}
const slugs = new Set();
{
  const seen = new Map();
  for (const h of allHeadings) {
    const s = slug(h);
    const n = seen.get(s) ?? 0;
    slugs.add(n === 0 ? s : `${s}-${n}`);
    seen.set(s, n + 1);
  }
}
for (const { target } of links) {
  if (/^https?:\/\//.test(target)) continue;
  if (/^mailto:/i.test(target)) { fail(`link "${target}" is an email link`); continue; }
  if (target.startsWith("#")) {
    if (!slugs.has(target.slice(1))) fail(`anchor "${target}" matches no heading`);
    continue;
  }
  const rel = decodeURIComponent(target.split("#")[0]);
  if (!fs.existsSync(path.resolve(rel))) fail(`link target "${target}" does not exist`);
}
const linkTargets = (name) => links.filter((l) => l.section === name).map((l) => l.target.replace(/^\.\//, ""));
for (const t of [
  "docs/specs/", "docs/tasks/", "docs/reports/", "docs/reviews/",
  "docs/ecss/TS.md", "docs/ecss/DDF.md", "docs/ecss/DJF.md", "docs/ecss/TR.md", "docs/ecss/SUM.md",
]) {
  if (!linkTargets("How it was built").some((x) => x === t || x === t.replace(/\/$/, "")))
    fail(`section "How it was built" lacks a link to "${t}"`);
}
if (!linkTargets("Acknowledgements").includes("THIRD_PARTY_NOTICES.md"))
  fail(`section "Acknowledgements" lacks a link to "THIRD_PARTY_NOTICES.md"`);

// ---- Collapsible sections ----
const opens = (text.match(/<details>/g) ?? []).length;
const closes = (text.match(/<\/details>/g) ?? []).length;
if (opens !== closes) fail(`${opens} <details> but ${closes} </details>`);
for (const name of ["The checklist", "How it was built", "Repository layout"]) {
  const body = sectionText(name);
  if (!body.includes("<details>") || !body.includes("</details>") || !body.includes("<summary>"))
    fail(`section "${name}" has no <details> block with a <summary>`);
}
lines.forEach((line, i) => {
  if (line.includes("</summary>") && (lines[i + 1] ?? "x").trim() !== "")
    fail(`line ${i + 1}: </summary> is not followed by a blank line`);
});

// ---- Mermaid diagrams ----
const EXPECTED_MERMAID = {
  "What it does": ["V1", "V1.1", "V2"],
  "How the review works": ["C1", "A1", "S1"],
  "Architecture": ["reviewRequirements"],
  "How it was built": ["Claude", "Codex"],
};
const mermaidSections = mermaidBlocks.map((b) => b.section);
if (JSON.stringify(mermaidSections) !== JSON.stringify(Object.keys(EXPECTED_MERMAID)))
  fail(`mermaid blocks are in sections ${JSON.stringify(mermaidSections)}, expected ${JSON.stringify(Object.keys(EXPECTED_MERMAID))}`);
for (const b of mermaidBlocks) {
  for (const s of EXPECTED_MERMAID[b.section] ?? []) {
    if (!b.src.includes(s)) fail(`the mermaid block in "${b.section}" lacks "${s}"`);
  }
}
if (mermaidBlocks.length > 0) {
  const dom = new JSDOM("<!doctype html><html><body></body></html>");
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({ startOnLoad: false });
  for (const b of mermaidBlocks) {
    try {
      await mermaid.parse(b.src);
    } catch (e) {
      fail(`the mermaid block in "${b.section}" does not parse: ${String(e?.message ?? e).split("\n")[0]}`);
    }
  }
}

// ---- Forbidden text ----
const proseText = prose.join("\n");
for (const word of ["vibe", "linkedin", "lorem", "todo"]) {
  if (text.toLowerCase().includes(word)) fail(`the file contains the forbidden text "${word}"`);
}
if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(proseText)) fail("the file contains an email address");

if (fails.length) {
  for (const f of fails) console.log(`FAIL ${f}`);
  process.exit(1);
}
console.log("OK");
