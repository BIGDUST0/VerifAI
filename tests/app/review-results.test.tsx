// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReviewSections } from "../../src/app/review-sections";

const NONE = async () => Response.json({ state: "none" });
const RUN = (processed: number, total: number) => async () => Response.json({
  state: "running", processed, total,
});
const PASS = { result: "PASS", finding: null };
const REVIEW = {
  A1: PASS, A2: PASS, A3: PASS, A4: PASS, A5: PASS, A6: PASS, A7: PASS, A8: PASS,
  S1: { result: "PASS", corrections: [] },
  suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null,
};
const RESULT = (n: number) => ({
  row: n + 1, id: "REQ-" + n, text: "The system shall do task " + n + ".", verificationMethods: ["T"],
  codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] },
  review: REVIEW, source: "ai", model: "fake-model", notEvaluatedReason: null, score: 100, status: "GREEN",
});
const DONE = (n: number) => async () => Response.json({
  state: "done", processed: n, total: n, results: Array.from({ length: n }, (_, i) => RESULT(i + 1)),
});
const FAILED = (processed: number, total: number) => async () => Response.json({
  state: "failed", processed, total,
});
const PENDING = () => new Promise<Response>(() => {});

function answers(...list: (() => Promise<Response>)[]) {
  const fetchMock = vi.fn<typeof fetch>();
  for (const answer of list) fetchMock.mockImplementationOnce(answer);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function step(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms));
}

async function show(missingKey = false) {
  const component = render(<ReviewSections missingKey={missingKey} />);
  await step(0);
  return component;
}

const section3 = () => screen.getByRole("region", { name: "3. Upload and review" });
const section4 = () => screen.getByRole("region", { name: "4. Results" });
const notes4 = () => Array.from(section4().querySelectorAll("p.note"), (note) => note.textContent);

const INVALID = (errors: object[], errorCount: number) => async () => Response.json({
  result: "invalid", errors, errorCount,
}, { status: 422 });

const input = () => screen.getByLabelText<HTMLInputElement>("File in the template format (.xlsx)");
const button = () => section3().querySelector<HTMLButtonElement>(".picker button")!;

function choose(file: File) {
  fireEvent.change(input(), { target: { files: [file] } });
}

async function send() {
  fireEvent.click(button());
  await step(0);
}

const FINISHED = (results: object[]) => async () => Response.json({
  state: "done", processed: results.length, total: results.length, results,
});
const FAIL = (finding: string) => ({ result: "FAIL", finding });
const REVERSED = Object.fromEntries(Object.entries({
  ...REVIEW,
  A1: FAIL("Not quantified."),
  A3: FAIL("Two requirements."),
  A6: { result: "N/A", finding: null },
  A7: FAIL("Not verifiable."),
  S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] },
}).reverse());
const GREEN_AI = RESULT(1);
const RED_MEMORY = {
  ...RESULT(2),
  codeChecks: { C1: "FAIL", C2: "FAIL", C3: "PASS", forbiddenTerms: ["etc."] },
  review: REVERSED, source: "memory", score: 42, status: "RED",
};
const NOT_EVALUATED = {
  ...RESULT(3),
  verificationMethods: [],
  codeChecks: { C1: "PASS", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["goal"] },
  review: null, source: null, model: null, notEvaluatedReason: "error", score: null, status: "NOT EVALUATED",
};
const YELLOW_AI = {
  ...RESULT(4), review: { ...REVIEW, A5: FAIL("Ambiguous.") }, score: 91, status: "YELLOW",
};
const NOT_EVALUATED_CLEAN = {
  ...RESULT(5), review: null, source: null, model: null, notEvaluatedReason: "schema",
  score: null, status: "NOT EVALUATED",
};

const region = () => within(section4()).queryByRole("region", { name: "Results table" });

function bodyRows() {
  return Array.from(region()?.querySelectorAll("tbody tr") ?? []);
}

function cells() {
  return bodyRows().map((row) => [
    row.querySelector("th")?.textContent,
    ...Array.from(row.querySelectorAll("td:not(.col-details)"), (cell) => cell.textContent),
  ]);
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("review results", () => {
  it("shows the results of a finished review", async () => {
    vi.useFakeTimers();
    answers(FINISHED([GREEN_AI, RED_MEMORY, NOT_EVALUATED]));
    await show();

    const children = Array.from(section4().children);
    expect(children.map((child) => child.tagName)).toEqual(["H2", "P", "DIV"]);
    expect(notes4()).toEqual(["Results of the last review since the application started."]);

    const container = region();
    expect(container).toBe(children[2]);
    expect(container?.classList.contains("table-region")).toBe(true);
    expect(container?.getAttribute("tabindex")).toBe("0");
    const tables = container!.querySelectorAll("table");
    expect(tables).toHaveLength(1);
    expect(tables[0].classList.contains("table")).toBe(true);
    const caption = tables[0].caption;
    expect(caption?.textContent).toBe("Review results, one row per requirement. Use the Details button of a row to show its details.");
    expect(caption?.classList.contains("visually-hidden")).toBe(true);
    expect(Array.from(tables[0].querySelectorAll("th[scope=col]"), (header) => header.textContent))
      .toEqual(["Details", "ID", "Status", "Score (%)", "Failed checks", "Source"]);
    expect(cells()).toEqual([
      ["REQ-1", "GREEN", "100", "None", "AI"],
      ["REQ-2", "RED", "42", "C1, C2, A1, A3, A7, S1", "memory"],
      ["REQ-3", "NOT EVALUATED", "", "C2, C3", ""],
    ]);
    for (const row of bodyRows()) {
      expect(row.children[0].className).toBe("col-details");
      expect(row.children[1].tagName).toBe("TH");
      expect(row.children[1].getAttribute("scope")).toBe("row");
    }
  });

  it("shows the status as a badge", async () => {
    vi.useFakeTimers();
    answers(FINISHED([GREEN_AI, YELLOW_AI, RED_MEMORY, NOT_EVALUATED]));
    await show();

    const badges = bodyRows().map((row) => {
      const status = row.children[2];
      expect(status.children).toHaveLength(1);
      const badge = status.children[0];
      expect(badge.tagName).toBe("SPAN");
      return [badge.className, badge.textContent];
    });
    expect(badges).toEqual([
      ["badge badge--green", "GREEN"],
      ["badge badge--yellow", "YELLOW"],
      ["badge badge--red", "RED"],
      ["badge badge--grey", "NOT EVALUATED"],
    ]);
  });

  it("lists the failed checks in a fixed order", async () => {
    vi.useFakeTimers();
    answers(FINISHED([RED_MEMORY, YELLOW_AI, NOT_EVALUATED, NOT_EVALUATED_CLEAN, GREEN_AI]));
    await show();

    const failed = bodyRows().map((row) => row.children[4]);
    expect(failed.map((cell) => cell.textContent)).toEqual(["C1, C2, A1, A3, A7, S1", "A5", "C2, C3", "None", "None"]);
    for (const cell of failed.slice(0, 3)) {
      expect(cell.children).toHaveLength(0);
    }
    for (const cell of failed.slice(3)) {
      expect(cell.children).toHaveLength(1);
      expect(cell.children[0].tagName).toBe("SPAN");
      expect(cell.children[0].className).toBe("muted");
    }
  });

  it("marks the cells for the column styles", async () => {
    vi.useFakeTimers();
    answers(FINISHED([YELLOW_AI]));
    await show();

    const headers = Array.from(region()?.querySelectorAll("thead th") ?? []);
    expect(headers.map((header) => [header.textContent, header.className])).toEqual([
      ["Details", "col-details"], ["ID", ""], ["Status", "col-status"], ["Score (%)", "col-score"], ["Failed checks", ""], ["Source", "col-source"],
    ]);
    const row = bodyRows()[0];
    const id = row.querySelector("th");
    expect(id?.children).toHaveLength(1);
    const value = id!.children[0];
    expect(value.tagName).toBe("SPAN");
    expect(value.className).toBe("data result-id");
    expect(value.textContent).toBe("REQ-4");
    expect(Array.from(row.querySelectorAll("td"), (cell) => cell.className))
      .toEqual(["col-details", "col-status", "col-score", "", "col-source"]);
  });

  it("shows the values from the file as text", async () => {
    vi.useFakeTimers();
    answers(FINISHED([{ ...RESULT(1), id: "<b>x</b>" }, { ...RESULT(2), id: "\u202eabc" }]));
    await show();

    expect(cells().map(([id]) => id)).toEqual(["<b>x</b>", "\u202eabc"]);
    expect(section4().querySelector("b")).toBeNull();
  });

  it("shows no table without results", async () => {
    vi.useFakeTimers();
    const emptyDone = DONE(0);
    for (const answer of [NONE, RUN(1, 12), FAILED(2, 12), emptyDone, PENDING]) {
      answers(answer);
      await show();
      expect(region()).toBeNull();
      expect(section4().querySelector("table")).toBeNull();
      if (answer === emptyDone) {
        expect(Array.from(section4().children, (child) => child.tagName)).toEqual(["H2", "P"]);
      }
      cleanup();
    }
  });

  it("shows the results when a running review ends", async () => {
    vi.useFakeTimers();
    answers(RUN(1, 2), FINISHED([GREEN_AI, YELLOW_AI]));
    await show();
    expect(region()).toBeNull();

    await step(1000);
    expect(cells()).toEqual([
      ["REQ-1", "GREEN", "100", "None", "AI"],
      ["REQ-4", "YELLOW", "91", "A5", "AI"],
    ]);
  });

  it("keeps the results after a rejected file", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(FINISHED([GREEN_AI, YELLOW_AI, NOT_EVALUATED]), INVALID([{ code: "V02" }], 1));
    await show();
    choose(file);
    await send();

    expect(section3().querySelector("#outcome .notice--error")).not.toBeNull();
    expect(cells()).toEqual([
      ["REQ-1", "GREEN", "100", "None", "AI"],
      ["REQ-4", "YELLOW", "91", "A5", "AI"],
      ["REQ-3", "NOT EVALUATED", "", "C2, C3", ""],
    ]);
  });
});
