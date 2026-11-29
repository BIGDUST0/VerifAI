import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import * as m from "../../../src/review/verdict-memory.ts";
import * as p from "../../../src/review/prompt.ts";

const MODEL = "claude-opus-5-5";
const PASS = { result: "PASS", finding: null };
const REVIEW = { A1: PASS, A2: PASS, A3: PASS, A4: PASS, A5: PASS, A6: PASS, A7: PASS, A8: PASS,
  S1: { result: "PASS", corrections: [] }, suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null };
const item = (n) => ({ id: "REQ-" + n, text: "The system shall do task " + n + ".", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } });
const key = (n) => m.verdictKey({ text: item(n).text, verificationMethods: ["T"], checklistVersion: p.CHECKLIST_VERSION, model: MODEL, systemPromptVersion: p.SYSTEM_PROMPT_VERSION });
const dir = path.join(import.meta.dirname, "tmp");
const file = path.join(dir, "vm.json");
beforeAll(() => fs.mkdirSync(dir, { recursive: true }));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
const rs = JSON.stringify(REVIEW).slice(1, -1);
const write = (t) => fs.writeFileSync(file, t);
const recall1 = () => m.recallVerdicts(file, MODEL, [item(1)]);

it("baseline raw valid", () => { write(`{"${key(1)}":{"model":"x","review":{${rs}}}}`); console.log("baseline", JSON.stringify(recall1())); });
it("proto in review", () => { write(`{"${key(1)}":{"model":"x","review":{${rs},"__proto__":{"a":1}}}}`); console.log("review __proto__", JSON.stringify(recall1())); });
it("proto in nested A1", () => { write(`{"${key(1)}":{"model":"x","review":{${rs.replace('"A1":{"result":"PASS","finding":null}','"A1":{"result":"PASS","finding":null,"__proto__":{}}')}}}}`); console.log("A1 __proto__", JSON.stringify(recall1())); });
it("proto in S1 corrections", () => { write(`{"${key(1)}":{"model":"x","review":{${rs.replace('"corrections":[]','"corrections":[{"wrong":"a","correct":"b","__proto__":{}}]')}}}}`); console.log("corrections __proto__", JSON.stringify(recall1())); });
it("proto replaces review at entry level", () => { write(`{"${key(1)}":{"model":"x","__proto__":{${rs}}}}`); console.log("entry model+__proto__", JSON.stringify(recall1())); });
it("proto extra at entry level", () => { write(`{"${key(1)}":{"model":"x","review":{${rs}},"__proto__":{}}}`); console.log("entry +__proto__", JSON.stringify(recall1())); });
it("proto top-level", () => { write(`{"${key(1)}":{"model":"x","review":{${rs}}},"__proto__":{}}`); console.log("top __proto__", JSON.stringify(recall1())); });
it("constructor key in review", () => { write(`{"${key(1)}":{"model":"x","review":{${rs},"constructor":1}}}`); console.log("review constructor", JSON.stringify(recall1())); });
it("index undefined via proto? hasOwn", () => { write(`{"${key(1)}":{"model":"x","review":{${rs},"index":null}}}`); console.log("review index:null", JSON.stringify(recall1())); });
it("outcomes longer than items", () => {
  fs.rmSync(file, { force: true });
  let err = null;
  try { m.rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [{ ok: true, review: REVIEW }, { ok: true, review: REVIEW }] }); } catch (e) { err = e; }
  console.log("outcomes>items:", err && err.constructor.name, err && err.message, "fileExists", fs.existsSync(file));
});
it("items longer than outcomes", () => {
  fs.rmSync(file, { force: true });
  m.rememberVerdicts(file, MODEL, [item(1), item(2)], { model: MODEL, outcomes: [{ ok: true, review: REVIEW }] });
  console.log("items>outcomes keys:", Object.keys(JSON.parse(fs.readFileSync(file, "utf8"))).length);
});
it("rename over existing file held open for read", () => {
  m.rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [{ ok: true, review: REVIEW }] });
  const fd = fs.openSync(file, "r");
  let err = null;
  try { m.rememberVerdicts(file, MODEL, [item(2)], { model: MODEL, outcomes: [{ ok: true, review: REVIEW }] }); } catch (e) { err = e; }
  fs.closeSync(fd);
  console.log("rename while open:", err ? err.code : "ok", "keys", Object.keys(JSON.parse(fs.readFileSync(file, "utf8"))).length, "dir", fs.readdirSync(dir).join(","));
});
it("stale tmp present", () => {
  fs.writeFileSync(file + ".tmp", "garbage");
  m.rememberVerdicts(file, MODEL, [item(3)], { model: MODEL, outcomes: [{ ok: true, review: REVIEW }] });
  console.log("stale tmp:", fs.readdirSync(dir).join(","));
});
it("BOM file", () => { fs.writeFileSync(file, "﻿" + `{"${key(1)}":{"model":"x","review":{${rs}}}}`); console.log("BOM", JSON.stringify(recall1())); });
