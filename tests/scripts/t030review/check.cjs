// Review of T-030. 1: diffWords against the definition of the task, computed by trying every subset of words, on random
// texts with mixed white space. 2: the time of long texts. 3: the tests of the task against wrong versions of the code.
// 4: build/page.html for a screenshot. Usage: node tests/scripts/t030review/check.cjs
const fs = require("fs"), path = require("path"), ts = require("typescript"), { spawnSync } = require("child_process"), { pathToFileURL } = require("url");
const repo = path.resolve(__dirname, "../../.."), build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const read = (f) => fs.readFileSync(path.join(repo, f), "utf8").replace(/\r\n/g, "\n");
const esm = (s) => ts.transpileModule(s, { fileName: "x.tsx", compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const W = read("src/app/word-diff.ts"), D = read("src/app/result-details.tsx"), S = read("src/app/review-sections.tsx");

// The definition: flags of the kept words. Among the longest common subsequences, keep each word, first to last, if possible.
function keptByDefinition(original, suggested) {
  const o = original.match(/\S+/g) ?? [], w = suggested.match(/\S+/g) ?? [];
  let best = [], max = -1;
  for (let m = 0; m < 1 << w.length; m++) {
    let i = 0, n = 0, ok = true;
    for (let j = 0; j < w.length && ok; j++) if (m >> j & 1) { while (i < o.length && o[i] !== w[j]) i++; if (i++ >= o.length) ok = false; else n++; }
    if (ok && n > max) { max = n; best = [m]; } else if (ok && n === max) best.push(m);
  }
  for (let j = 0; j < w.length; j++) { const keep = best.filter((m) => m >> j & 1); if (keep.length) best = keep; }
  return w.map((_, j) => Boolean(best[0] >> j & 1));
}
function expectedParts(original, suggested) {
  const kept = keptByDefinition(original, suggested), tokens = suggested.match(/\s+|\S+/g) ?? [], parts = []; let k = 0;
  tokens.forEach((t, i) => {
    let changed;
    if (/\S/.test(t)) changed = !kept[k++]; else changed = i > 0 && i < tokens.length - 1 && !kept[k - 1] && !kept[k];
    const last = parts.at(-1); if (last && last.changed === changed) last.text += t; else parts.push({ text: t, changed });
  });
  return parts;
}
(async () => {
  fs.writeFileSync(path.join(build, "w.control.mjs"), esm(W));
  const { diffWords } = await import(pathToFileURL(path.join(build, "w.control.mjs")));
  const pick = (a) => a[Math.floor(Math.random() * a.length)], spaces = [" ", " ", "  ", "\n", "\t", "\u00a0", " \n "];
  const text = (max, words) => { let s = Math.random() < 0.2 ? pick(spaces) : ""; const n = Math.floor(Math.random() * (max + 1)); for (let i = 0; i < n; i++) s += (i ? pick(spaces) : "") + pick(words); return s + (Math.random() < 0.2 ? pick(spaces) : ""); };
  let n = 0;
  for (const words of [["a", "b"], ["a", "b", "c"], ["a", "b", "c", "d", "e"], ["The", "the", "stop", "stop.", "<b>", "è"]]) for (let i = 0; i < 15000; i++, n++) {
    const o = text(9, words), s = text(9, words), got = JSON.stringify(diffWords(o, s)), want = JSON.stringify(expectedParts(o, s));
    if (got !== want) { console.log("DIFFERENT", JSON.stringify([o, s]), "\n got ", got, "\n want", want); process.exit(1); }
  }
  console.log("random pairs equal to the definition:", n);
  const big = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join(" ");
  for (const [label, o, s] of [["1000 x 1000", big(1000, (i) => "abcdefg"[(i * i) % 7]), big(1000, (i) => "abcdefg"[(i * 3) % 7])], ["1000 x 10000", big(1000, (i) => "abcdefg"[(i * i) % 7]), big(10000, (i) => "abcdefg"[(i * 3) % 7])], ["1000 x 10000, nothing in common", big(1000, () => "a"), big(10000, () => "b")]]) { const t = performance.now(); diffWords(o, s); console.log(label, "words:", Math.round(performance.now() - t), "ms"); }

  const M = { // [file, from, to]
    control: null,
    caseInsensitive: ["W", "  const kept = new Array", "  if (original !== original.toLowerCase() || suggested !== suggested.toLowerCase()) { let at = 0; return diffWords(original.toLowerCase(), suggested.toLowerCase()).map((p) => ({ text: suggested.slice(at, at += p.text.length), changed: p.changed })); }\n  const kept = new Array"],
    punctuationIgnored: ["W", "  const kept = new Array", "  if (/[.]/.test(original + suggested)) { const bare = (s: string) => s.replace(/[.]/g, \"_\").replace(/_(?=\\s|$)/g, \"\"); if (bare(suggested).length === suggested.length) return diffWords(bare(original), suggested); }\n  const kept = new Array"],
    greedy: ["W", "match !== -1 && 1 + lengths[match + 1][j + 1] === lengths[originalStart][j]", "match !== -1"],
    sharedSpaceLost: ["W", "const end = lastWord.index + lastWord[0].length;", "const end = lastWord.index + lastWord[0].length + 1;"],
    oneInsPerWord: ["W", "while (i + 1 < suggestedWords.length && !kept[i + 1]) i++;", ""],
    tailLost: ["W", "if (cursor < suggested.length) parts", "if (false) parts"],
    inverted: ["D", "part.changed ?", "!part.changed ?"],
    swappedArguments: ["D", "diffWords(text, suggestion)", "diffWords(suggestion, text)"],
    noNote: ["D", "<p className=\"note\">Highlighted words are new or changed compared with the original requirement.</p>", ""],
    noClass: ["D", "<ins className=\"diff\" key", "<ins key"],
    idCompared: ["D", "diffWords(text, suggestion)", "diffWords(id + text, suggestion)"],
  };
  fs.writeFileSync(path.join(build, "definition.mjs"), esm(read("src/template/definition.ts")));
  fs.writeFileSync(path.join(build, "vitest.config.mjs"), 'import { defineConfig } from "vitest/config";\nexport default defineConfig({ test: { include: ["tests/scripts/t030review/build/*.spike.test.mjs"] } });\n');
  const T = read("tests/app/result-details.test.tsx"), U = read("tests/app/word-diff.test.ts");
  const panelTest = (code, name) => "// @vitest-environment jsdom\n" + esm(code).replace('"../../src/app/review-sections"', `"./s.${name}.mjs"`);
  for (const [name, m] of Object.entries(M)) {
    let w = W, d = D;
    if (m) { const t = m[0] === "W" ? W : D; if (t.split(m[1]).length !== 2) throw new Error(name + " anchor"); const c = t.replace(m[1], () => m[2]); if (m[0] === "W") w = c; else d = c; }
    fs.writeFileSync(path.join(build, `w.${name}.mjs`), esm(w));
    fs.writeFileSync(path.join(build, `d.${name}.mjs`), esm(d).replace('"./word-diff"', `"./w.${name}.mjs"`));
    fs.writeFileSync(path.join(build, `s.${name}.mjs`), esm(S).replace('"../template/definition"', '"./definition.mjs"').replace('"./result-details"', `"./d.${name}.mjs"`));
    fs.writeFileSync(path.join(build, `${name}-panel.spike.test.mjs`), panelTest(T, name));
    fs.writeFileSync(path.join(build, `${name}-words.spike.test.mjs`), esm(U).replace('"../../src/app/word-diff"', `"./w.${name}.mjs"`));
  }
  fs.writeFileSync(path.join(build, "dump.spike.test.mjs"), panelTest(T.replace(/describe\("result details"[\s\S]*$/, `
import { writeFileSync } from "node:fs";
it("dump", async () => { vi.useFakeTimers();
  const R = (n, text, ...suggestedRequirements) => ({ ...SINGLE, row: n + 1, id: "REQ-" + n, text, review: { ...SINGLE.review, suggestedRequirements } });
  answers(FINISHED([
    { ...SPLIT, text: "The system shall log every error and shall send an alert.", review: { ...SPLIT.review, suggestedRequirements: ["The system shall log every error.", "The system shall send an alert to the operator."] } },
    R(5, "The system shall provide a rapid response to user commands.", "The system shall respond to each user command within [TBD: maximum response time], and it shall show the operator a message that says how long the command has been waiting for a response."),
    R(6, "The system shall quickly stop.", "The system shall stop."),
    R(7, "Line one\\nline two", "Line one <b>bold</b>\\nline \\u202etwo reversed " + "x".repeat(200)) ]));
  const c = await show(); for (const b of buttons()) fireEvent.click(b); writeFileSync(${JSON.stringify(path.join(build, "body.html"))}, c.container.innerHTML); });`), "control"));
  const r = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--config", "tests/scripts/t030review/build/vitest.config.mjs"], { cwd: repo, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  const out = r.stdout + r.stderr, failed = {};
  for (const [, f, t] of out.matchAll(/FAIL .*build\/(\w+)-(?:panel|words)\.spike\.test\.mjs > .*? > (.*)/g)) (failed[f] ??= new Set()).add(t);
  for (const k of Object.keys(M)) console.log(k.padEnd(18), failed[k] ? "CAUGHT by " + [...failed[k]].join("; ") : "all pass");
  console.log(out.match(/Tests  .*/)[0]);
  fs.writeFileSync(path.join(build, "page.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><style>${read("src/app/globals.css")}</style><main class="page">${fs.readFileSync(path.join(build, "body.html"), "utf8")}</main></html>`);
})();
