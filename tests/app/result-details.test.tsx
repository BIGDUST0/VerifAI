// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReviewSections } from "../../src/app/review-sections";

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

const CONFLICT = async () => Response.json({ result: "review_running" }, { status: 409 });

const SPLIT = {
  ...RESULT(1), text: "Line one etc.\nline two goal", verificationMethods: [],
  codeChecks: { C1: "FAIL", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["etc.", "goal"] },
  review: {
    ...REVIEW, A1: FAIL("Not quantified."), A3: FAIL("Two requirements."), A8: { result: "N/A", finding: null },
    S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }, { wrong: "teh", correct: "the" }] },
    suggestedRequirements: ["The system shall start.", "The system shall stop."],
    suggestedVerificationMethods: ["T", "A"], methodRationale: "A test shows the time.",
  },
  score: 30, status: "RED",
};
const SINGLE = {
  ...RESULT(2), verificationMethods: ["T", "A"],
  review: { ...REVIEW, A5: FAIL("Ambiguous."), suggestedRequirements: ["The system shall stop within 2 s."] },
  source: "memory", score: 91, status: "YELLOW",
};
const GREEN_FIX = {
  ...RESULT(3),
  review: {
    ...REVIEW, S1: { result: "FAIL", corrections: [{ wrong: "teh", correct: "the" }] },
    suggestedRequirements: ["The system shall do the task."],
  },
  score: 95,
};
const UNREVIEWED = (n: number, reason: string) => ({
  ...RESULT(n), verificationMethods: [], codeChecks: { C1: "PASS", C2: "PASS", C3: "FAIL", forbiddenTerms: [] },
  review: null, source: null, model: null, notEvaluatedReason: reason, score: null, status: "NOT EVALUATED",
});

const region = () => within(section4()).queryByRole("region", { name: "Results table" });

function bodyRows() {
  return Array.from(region()?.querySelectorAll("tbody tr") ?? []);
}

const buttons = () => within(region()!).getAllByRole("button", { name: "Details" });
const panel = (row: number) => document.getElementById("details-" + row);

function suggestion(row: number) {
  const term = Array.from(panel(row)!.querySelectorAll("dt"))
    .find((element) => element.textContent === "Suggested requirement");
  return term!.nextElementSibling!;
}

function fields(row: number) {
  return Array.from(panel(row)!.querySelectorAll("dt"), (term) => {
    const description = term.nextElementSibling!;
    const items = Array.from(description.querySelectorAll("li, div"), (item) => item.textContent);
    return [term.textContent, ...(items.length > 0 ? items : [description.textContent])];
  });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("result details", () => {
  it("opens and closes the details of a row", async () => {
    vi.useFakeTimers();
    answers(FINISHED([SPLIT, SINGLE]));
    await show();

    expect(buttons()).toHaveLength(2);
    const first = buttons()[0];
    first.focus();
    expect(first.getAttribute("type")).toBe("button");
    expect(first.className).toBe("details-button");
    expect(first.getAttribute("aria-controls")).toBe("details-2");
    expect(first.getAttribute("aria-expanded")).toBe("false");
    expect(first.querySelector('[aria-hidden="true"]')?.textContent).toBe("▸");
    expect(first.querySelector(".visually-hidden")?.textContent).toBe("Details");
    expect(panel(2)).toBeNull();

    fireEvent.click(first);

    expect(first.getAttribute("aria-expanded")).toBe("true");
    expect(first.querySelector('[aria-hidden="true"]')?.textContent).toBe("▾");
    expect(buttons()[0]).toBe(first);
    expect(document.activeElement).toBe(first);
    const rows = bodyRows();
    expect(rows).toHaveLength(3);
    expect(rows.map((row) => row.className)).toEqual(["row--open", "row--open", ""]);
    expect(rows[1].children).toHaveLength(1);
    const cell = panel(2);
    expect(rows[1].children[0]).toBe(cell);
    expect(cell?.tagName).toBe("TD");
    expect(cell?.getAttribute("colspan")).toBe("6");
    expect(cell?.className).toBe("details-cell");
    expect(cell?.children).toHaveLength(1);
    expect(cell?.children[0].tagName).toBe("DL");
    expect(cell?.children[0].className).toBe("details");

    fireEvent.click(first);

    expect(first.getAttribute("aria-expanded")).toBe("false");
    expect(first.querySelector('[aria-hidden="true"]')?.textContent).toBe("▸");
    expect(panel(2)).toBeNull();
    expect(bodyRows().map((row) => row.className)).toEqual(["", ""]);
  });

  it("keeps several rows open", async () => {
    vi.useFakeTimers();
    answers(FINISHED([SPLIT, SINGLE]));
    await show();

    for (const control of buttons()) fireEvent.click(control);
    expect(panel(2)).not.toBeNull();
    expect(panel(3)).not.toBeNull();

    fireEvent.click(buttons()[0]);
    expect(panel(2)).toBeNull();
    expect(panel(3)).not.toBeNull();
  });

  it("shows every field of a split requirement", async () => {
    vi.useFakeTimers();
    answers(FINISHED([SPLIT]));
    await show();
    fireEvent.click(buttons()[0]);

    expect(fields(2)).toEqual([
      ["ID", "REQ-1"],
      ["Requirement", "Line one etc.\nline two goal"],
      ["Failed checks",
        "C1: The text does not contain \"shall\".",
        "C2: Forbidden terms: etc., goal.",
        "C3: No verification method declared.",
        "A1: Not quantified.",
        "A3: Two requirements.",
        "S1: recieve → receive; teh → the"],
      ["Suggested requirement", "REQ-1.1 The system shall start.", "REQ-1.2 The system shall stop."],
      ["Declared verification method", "None"],
      ["Suggested verification method", "T, A"],
      ["Method rationale", "A test shows the time."],
    ]);
    expect(Array.from(panel(2)!.querySelectorAll("p"), (note) => note.textContent)).toEqual([
      "Highlighted words are new or changed compared with the original requirement.",
    ]);
  });

  it("shows one suggested requirement without a prefix", async () => {
    vi.useFakeTimers();
    answers(FINISHED([SINGLE]));
    await show();
    fireEvent.click(buttons()[0]);

    expect(fields(3)).toEqual([
      ["ID", "REQ-2"],
      ["Requirement", "The system shall do task 2."],
      ["Failed checks", "A5: Ambiguous."],
      ["Suggested requirement", "The system shall stop within 2 s."],
      ["Declared verification method", "T, A"],
    ]);
  });

  it("highlights the new words of a suggested requirement", async () => {
    vi.useFakeTimers();
    answers(FINISHED([{
      ...SINGLE,
      text: "The system shall be user-friendly.",
      review: {
        ...SINGLE.review,
        suggestedRequirements: ["The system shall display every error message within 2 s."],
      },
    }]));
    await show();
    fireEvent.click(buttons()[0]);

    const children = Array.from(suggestion(3).children);
    expect(children.map((element) => element.tagName)).toEqual(["P", "DIV"]);
    const [note, line] = children;
    expect(note.className).toBe("note");
    expect(note.textContent).toBe("Highlighted words are new or changed compared with the original requirement.");
    expect(line.childNodes).toHaveLength(1);
    const text = line.children[0];
    expect(text.tagName).toBe("BDI");
    expect(text.className).toBe("data");
    expect(Array.from(text.childNodes, (node) => [node.nodeName, node.textContent])).toEqual([
      ["#text", "The system shall "],
      ["INS", "display every error message within 2 s."],
    ]);
    expect(text.children[0].className).toBe("diff");
  });

  it("compares each part of a split requirement with the whole original", async () => {
    vi.useFakeTimers();
    answers(FINISHED([{
      ...SPLIT,
      text: "The system shall log every error and shall send an alert.",
      review: {
        ...SPLIT.review,
        suggestedRequirements: [
          "The system shall log every error.",
          "The system shall send an alert to the operator.",
        ],
      },
    }]));
    await show();
    fireEvent.click(buttons()[0]);

    const lines = Array.from(suggestion(2).querySelectorAll("div"));
    expect(lines.map((line) => line.textContent)).toEqual([
      "REQ-1.1 The system shall log every error.",
      "REQ-1.2 The system shall send an alert to the operator.",
    ]);
    expect(lines.map((line) => Array.from(line.querySelectorAll("ins"), (ins) => ins.textContent))).toEqual([
      ["error."],
      ["alert to the operator."],
    ]);
  });

  it("highlights nothing when the suggestion only removes words", async () => {
    vi.useFakeTimers();
    answers(FINISHED([RESULT(1), {
      ...SINGLE,
      text: "The system shall quickly stop.",
      review: { ...SINGLE.review, suggestedRequirements: ["The system shall stop."] },
    }]));
    await show();
    for (const control of buttons()) fireEvent.click(control);

    expect(panel(2)!.querySelector("p, ins")).toBeNull();
    expect(suggestion(3).textContent).toBe(
      "Highlighted words are new or changed compared with the original requirement." + "The system shall stop.",
    );
    expect(panel(3)!.querySelector("ins")).toBeNull();
  });

  it("shows no suggested requirement for a green requirement", async () => {
    vi.useFakeTimers();
    answers(FINISHED([RESULT(1), GREEN_FIX]));
    await show();
    for (const control of buttons()) fireEvent.click(control);

    expect(fields(2)).toEqual([
      ["ID", "REQ-1"],
      ["Requirement", "The system shall do task 1."],
      ["Failed checks", "None"],
      ["Declared verification method", "T"],
    ]);
    expect(fields(4)).toEqual([
      ["ID", "REQ-3"],
      ["Requirement", "The system shall do task 3."],
      ["Failed checks", "S1: teh → the"],
      ["Declared verification method", "T"],
    ]);
  });

  it("shows why a requirement was not evaluated", async () => {
    vi.useFakeTimers();
    answers(FINISHED([
      UNREVIEWED(1, "schema"), UNREVIEWED(2, "rule"), UNREVIEWED(3, "error"), UNREVIEWED(4, "refusal"),
    ]));
    await show();
    for (const control of buttons()) fireEvent.click(control);

    const reasons = [
      "The AI response could not be read: it was incomplete or not in the expected format.",
      "The AI response for this requirement was inconsistent (for example, a failed check without an explanation) and was discarded.",
      "The AI service could not be reached, or it returned an error, after repeated attempts.",
      "The AI model declined to review this requirement.",
    ];
    for (const [index, reason] of reasons.entries()) {
      const n = index + 1;
      expect(fields(n + 1)).toEqual([
        ["ID", "REQ-" + n],
        ["Requirement", "The system shall do task " + n + "."],
        ["Not evaluated", reason + " It is not stored in the verdict memory: the next review sends it to the AI again."],
        ["Failed checks", "C3: No verification method declared."],
        ["Declared verification method", "None"],
      ]);
    }
  });

  it("shows the details as text", async () => {
    vi.useFakeTimers();
    const HOSTILE = {
      ...SPLIT, id: "<b>id</b>", text: "<i>text</i>",
      review: {
        ...SPLIT.review,
        A3: FAIL("<script>alert(1)</script>"),
        S1: { result: "FAIL", corrections: [{ wrong: "<u>wrong</u>", correct: "<s>correct</s>" }] },
        suggestedRequirements: ["<em>one</em>", "<q>two</q>"],
        methodRationale: "<a>why</a>",
      },
    };
    answers(FINISHED([HOSTILE]));
    await show();
    fireEvent.click(buttons()[0]);

    const values = Array.from(panel(2)!.querySelectorAll(".data"), (element) => element.textContent);
    expect(values).toEqual(expect.arrayContaining([
      "<b>id</b>", "<i>text</i>", "<script>alert(1)</script>", "<u>wrong</u>", "<s>correct</s>",
      "<em>one</em>", "<q>two</q>", "<a>why</a>",
    ]));
    expect(values.filter((value) => value === "<b>id</b>")).toHaveLength(3);
    expect(section4().querySelector("b, i, script, u, s, em, q, a")).toBeNull();
  });

  it("closes every row when new results arrive", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(FINISHED([SPLIT, SINGLE]), CONFLICT, FINISHED([GREEN_FIX, SINGLE]));
    await show();
    for (const control of buttons()) fireEvent.click(control);
    choose(file);
    await send();

    expect(bodyRows().map((row) => row.querySelector("th")?.textContent)).toEqual(["REQ-3", "REQ-2"]);
    expect(buttons().map((control) => control.getAttribute("aria-expanded"))).toEqual(["false", "false"]);
    expect(region()!.querySelector("dl")).toBeNull();
  });

  it("keeps the open rows after a rejected file", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(FINISHED([SPLIT, SINGLE]), INVALID([{ code: "V02" }], 1));
    await show();
    fireEvent.click(buttons()[1]);
    choose(file);
    await send();

    expect(section3().querySelector("#outcome .notice--error")).not.toBeNull();
    expect(buttons().map((control) => control.getAttribute("aria-expanded"))).toEqual(["false", "true"]);
    expect(panel(3)).not.toBeNull();
  });
});
