import fs from "node:fs";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
const rename = vi.hoisted(() => ({ codes: [], calls: 0 }));
vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal();
  const renameSync = (from, to) => {
    rename.calls += 1;
    const code = rename.codes.shift();
    if (code) throw Object.assign(new Error(code + ": simulated"), { code });
    return actual.renameSync(from, to);
  };
  return { ...actual, renameSync, default: { ...actual, renameSync } };
});
import { save } from "./retry-module.mjs";
const dir = fs.mkdtempSync(path.join("tests", "tmp", "spike-"));
afterEach(() => { vi.restoreAllMocks(); rename.calls = 0; rename.codes = []; });
it("retries then succeeds", () => {
  const wait = vi.spyOn(Atomics, "wait");
  rename.codes = ["EPERM", "EPERM"];
  const t0 = Date.now();
  save(path.join(dir, "a.json"), "{}");
  console.log("elapsed", Date.now() - t0, "waits", wait.mock.calls.map((c) => c[3]));
  expect(rename.calls).toBe(3);
  expect(wait).toHaveBeenCalledTimes(2);
  expect(fs.readdirSync(dir)).toEqual(["a.json"]);
});
it("gives up after 11", () => {
  const wait = vi.spyOn(Atomics, "wait").mockReturnValue("timed-out");
  rename.codes = Array(11).fill("EPERM");
  expect(() => save(path.join(dir, "b.json"), "{}")).toThrow(expect.objectContaining({ code: "EPERM" }));
  expect(rename.calls).toBe(11);
  expect(wait).toHaveBeenCalledTimes(10);
  fs.rmSync(dir, { recursive: true, force: true });
});
