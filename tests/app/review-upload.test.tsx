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
const REFUSE = () => Promise.reject(new TypeError("fetch failed"));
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
const status = () => screen.getByRole("status");
const notes4 = () => Array.from(section4().querySelectorAll("p.note"), (note) => note.textContent);

const ACCEPTED = (total: number) => async () => Response.json({ result: "started", total }, { status: 202 });
const INVALID = (errors: object[], errorCount: number) => async () => Response.json({
  result: "invalid", errors, errorCount,
}, { status: 422 });
const NO_KEY = (total: number) => async () => Response.json({ result: "missing_api_key", total }, { status: 503 });
const CONFLICT = async () => Response.json({ result: "review_running" }, { status: 409 });
const INTERNAL = async () => Response.json({ result: "internal_error" }, { status: 500 });
const FORBIDDEN = async () => Response.json({ result: "forbidden_origin" }, { status: 403 });
const STATUS418 = async () => Response.json({}, { status: 418 });
const TEXT = (status: number) => async () => new Response("not json", { status });

const input = () => screen.getByLabelText<HTMLInputElement>("File in the template format (.xlsx)");
const button = () => section3().querySelector<HTMLButtonElement>(".picker button")!;
const outcome = () => section3().querySelector<HTMLDivElement>("#outcome")!;

function choose(file: File) {
  fireEvent.change(input(), { target: { files: [file] } });
}

async function send() {
  fireEvent.click(button());
  await step(0);
}

function rows() {
  return Array.from(outcome().querySelectorAll("tbody tr"), (row) =>
    Array.from(row.querySelectorAll("td"), (cell) => cell.textContent));
}

function expectFocus(element: Element | null) {
  expect(document.activeElement).toBe(element);
  expect(element?.getAttribute("tabindex")).toBe("-1");
}

function expectReset(before: HTMLInputElement, disabled: boolean) {
  expect(input()).not.toBe(before);
  expect(input().disabled).toBe(disabled);
  expect(button().disabled).toBe(true);
  expect(button().textContent).toBe("Review file");
}

function expectOutcome(kind: "error" | "warning", text: string) {
  expect(outcome().children).toHaveLength(1);
  const notices = outcome().querySelectorAll(".notice.notice--" + kind);
  expect(notices).toHaveLength(1);
  const paragraph = notices[0].querySelector("p");
  expect(paragraph?.textContent).toBe(text);
  return paragraph;
}

function expectPreviousResults() {
  expect(status().querySelector(".notice.notice--success p")?.textContent)
    .toBe("Last review complete: 3 requirements. The results are in section 4.");
  expect(notes4()).toEqual(["Results of the last review since the application started."]);
}

const ALL_CODES = [
  { code: "V01" },
  { code: "V02" },
  { code: "V03" },
  { code: "V04", row: 1, column: "Verification Method" },
  { code: "V05" },
  { code: "V06", row: 7, column: "ID" },
  { code: "V07", row: 9, column: "ID", id: "REQ-1", duplicateOfRow: 3, duplicateOfId: "req.1" },
  { code: "V08", row: 10, column: "Requirement" },
  { code: "V09", row: 1048576, column: "Requirement" },
  { code: "V10", row: 12, column: "Verification Method" },
  { code: "V11" },
  { code: "V12" },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("review upload", () => {
  it("shows the file picker", async () => {
    vi.useFakeTimers();
    answers(NONE);
    await show();

    const picker = section3().children[1];
    expect(picker.tagName).toBe("DIV");
    expect(picker.classList.contains("picker")).toBe(true);
    const children = Array.from(picker.children);
    expect(children.map((child) => child.tagName)).toEqual(["LABEL", "INPUT", "BUTTON"]);
    const label = children[0] as HTMLLabelElement;
    expect(label.textContent).toBe("File in the template format (.xlsx)");
    expect(label.htmlFor).toBe("review-file");
    expect(input()).toBe(children[1]);
    expect(input().id).toBe("review-file");
    expect(input().type).toBe("file");
    expect(input().accept).toBe(".xlsx");
    expect(input().disabled).toBe(false);
    expect(button().type).toBe("button");
    expect(button().className).toBe("button button--primary");
    expect(button().textContent).toBe("Review file");
    expect(button().disabled).toBe(true);
  });

  it("blocks the picker until the first answer", async () => {
    vi.useFakeTimers();
    answers(PENDING);
    await show();
    expect(input().disabled).toBe(true);
    expect(button().disabled).toBe(true);
    expect(button().textContent).toBe("Review file");
  });

  it("blocks the picker while a review runs", async () => {
    vi.useFakeTimers();
    answers(RUN(1, 12), DONE(12));
    await show();
    expect(input().disabled).toBe(true);
    expect(button().disabled).toBe(true);
    await step(1000);
    expect(input().disabled).toBe(false);
    expect(button().disabled).toBe(true);
  });

  it("enables the button when a file is chosen", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(NONE);
    await show();
    choose(file);
    expect(button().disabled).toBe(false);
  });

  it("sends the chosen file", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    const fetchMock = answers(NONE, PENDING);
    await show();
    choose(file);
    await send();

    expect(fetchMock.mock.calls).toHaveLength(2);
    expect(fetchMock.mock.calls[1]).toEqual(["/reviews", { method: "POST", body: file }]);
    expect(fetchMock.mock.calls[1][1]?.body).toBe(file);
    expect(button().textContent).toBe("Uploading…");
    expect(input().disabled).toBe(true);
    expect(button().disabled).toBe(true);
  });

  it("starts a review", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    const fetchMock = answers(DONE(3), ACCEPTED(12), RUN(4, 12));
    await show();
    const before = input();
    choose(file);
    await send();

    expect(outcome().children).toHaveLength(0);
    const paragraph = status().querySelector("p");
    expect(paragraph?.textContent).toBe("Reviewing: 0 of 12 requirements processed.");
    expectFocus(paragraph);
    const progress = status().querySelector("progress");
    expect(progress?.getAttribute("max")).toBe("12");
    expect(progress?.getAttribute("value")).toBe("0");
    expect(status().querySelectorAll(".notice")).toHaveLength(0);
    expect(notes4()).toEqual(["The results appear here when the review ends."]);
    expectReset(before, true);
    expect(fetchMock.mock.calls).toHaveLength(2);
    await step(999);
    expect(fetchMock.mock.calls).toHaveLength(2);
    await step(1);
    expect(fetchMock.mock.calls).toHaveLength(3);
    expect(fetchMock.mock.calls[2]).toEqual(["/reviews", { cache: "no-store" }]);
    expect(status().querySelector("p")?.textContent).toBe("Reviewing: 4 of 12 requirements processed.");
  });

  it("lists the errors of a rejected file", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    const fetchMock = answers(DONE(3), INVALID(ALL_CODES, 12));
    await show();
    const before = input();
    choose(file);
    await send();

    const paragraph = expectOutcome("error", "12 errors found. Fix them in the file and upload it again.");
    expectFocus(paragraph);
    const children = Array.from(outcome().children[0].children);
    expect(children.map((child) => child.tagName)).toEqual(["P", "DIV"]);
    const region = within(outcome()).getByRole("region", { name: "Errors table" });
    expect(region).toBe(children[1]);
    expect(region.classList.contains("table-region")).toBe(true);
    expect(region.getAttribute("tabindex")).toBe("0");
    const table = region.querySelector("table");
    expect(table?.classList.contains("table")).toBe(true);
    expect(table?.caption?.textContent).toBe("Errors in the uploaded file");
    expect(table?.caption?.classList.contains("visually-hidden")).toBe(true);
    expect(Array.from(region.querySelectorAll("th[scope=col]"), (header) => header.textContent))
      .toEqual(["Code", "Row", "Column", "Message"]);
    expect(rows()).toEqual([
      ["V01", "", "", "The file is not a readable Excel workbook (.xlsx). Save it from Excel as .xlsx and upload it again."],
      ["V02", "", "", "The file is larger than 5 MB."],
      ["V03", "", "", "The file has no sheet named Requirements. Use the template (section 1), or convert your own file (section 2)."],
      ["V04", "1", "Verification Method (C)", "The header must be \"Verification Method\"."],
      ["V05", "", "", "The file is not in the format of template version 1. Download the template (section 1) and copy your requirements into it."],
      ["V06", "7", "ID (A)", "The ID is empty."],
      ["V07", "9", "ID (A)", "The ID \"REQ-1\" is the same as the ID \"req.1\" in row 3. IDs are compared ignoring letter case, hyphens (-) and full stops (.)."],
      ["V08", "10", "Requirement (B)", "The requirement text is empty."],
      ["V09", "1048576", "Requirement (B)", "The requirement text is longer than 2000 characters."],
      ["V10", "12", "Verification Method (C)", "The verification method is not valid. Write one or more of T, A, R, I separated by commas. Also accepted: Test, Analysis, RoD, Review of Design, Review of Document, Review of Doc, Inspection."],
      ["V11", "", "", "The file has more than 500 requirements. Split it into files of at most 500 requirements."],
      ["V12", "", "", "Columns A to D hold more than 10,000,000 characters below row 1. Remove the content that is not a requirement and upload the file again."],
    ]);
    expectReset(before, false);
    expectPreviousResults();
    await step(5000);
    expect(fetchMock.mock.calls).toHaveLength(2);
  });

  it("isolates the values from the file", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(NONE, INVALID([{
      code: "V07", row: 4, column: "ID", id: "<b>x</b>", duplicateOfRow: 2, duplicateOfId: "\u202eabc",
    }], 1));
    await show();
    choose(file);
    await send();

    const message = outcome().querySelector("tbody tr")?.children[3];
    expect(message?.textContent)
      .toBe("The ID \"<b>x</b>\" is the same as the ID \"\u202eabc\" in row 2. IDs are compared ignoring letter case, hyphens (-) and full stops (.).");
    expect(Array.from(message!.querySelectorAll("bdi.data"), (id) => id.textContent))
      .toEqual(["<b>x</b>", "\u202eabc"]);
    expect(outcome().querySelector("b")).toBeNull();
  });

  it("uses the singular for one error", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(NONE, INVALID([{ code: "V02" }], 1));
    await show();
    choose(file);
    await send();
    expect(outcome().querySelector("p")?.textContent).toBe("1 error found. Fix it in the file and upload it again.");
    expect(rows()).toEqual([["V02", "", "", "The file is larger than 5 MB."]]);
  });

  it("says when only the first 500 errors are listed", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    const errors = Array.from({ length: 500 }, (_, i) => ({ code: "V06", row: i + 2, column: "ID" }));
    answers(NONE, INVALID(errors, 501));
    await show();
    choose(file);
    await send();

    const children = Array.from(outcome().querySelector(".notice")!.children);
    expect(children.map((child) => child.tagName)).toEqual(["P", "P", "DIV"]);
    expect(children[0].textContent).toBe("501 errors found. Fix them in the file and upload it again.");
    expect(children[1].textContent).toBe("Only the first 500 are listed.");
    const listed = rows();
    expect(listed).toHaveLength(500);
    expect(listed[499]).toEqual(["V06", "501", "ID (A)", "The ID is empty."]);

    cleanup();
    answers(NONE, INVALID(errors, 500));
    await show();
    choose(file);
    await send();

    const exactLimit = Array.from(outcome().querySelector(".notice")!.children);
    expect(exactLimit.map((child) => child.tagName)).toEqual(["P", "DIV"]);
    expect(exactLimit[0].textContent).toBe("500 errors found. Fix them in the file and upload it again.");
  });

  it("reports a valid file without a key", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(DONE(3), NO_KEY(12));
    await show(true);
    const before = input();
    choose(file);
    expect(button().disabled).toBe(false);
    await send();

    expectFocus(expectOutcome(
      "warning",
      "The file is valid: 12 requirements. The review cannot start because the API key is missing (see the notice above).",
    ));
    expectReset(before, false);
    expectPreviousResults();

    cleanup();
    answers(NONE, NO_KEY(1));
    await show(true);
    choose(file);
    await send();
    expect(outcome().querySelector("p")?.textContent)
      .toBe("The file is valid: 1 requirement. The review cannot start because the API key is missing (see the notice above).");
  });

  it("shows a running review after a conflict", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    const warning = "A review is already running, started from another tab or window. Its progress is shown below.";
    const running = answers(NONE, CONFLICT, RUN(5, 12), RUN(6, 12));
    await show();
    choose(file);
    await send();

    expect(running.mock.calls).toHaveLength(3);
    expect(running.mock.calls[2]).toEqual(["/reviews", { cache: "no-store" }]);
    expectFocus(expectOutcome("warning", warning));
    expect(status().querySelector("p")?.textContent).toBe("Reviewing: 5 of 12 requirements processed.");
    expect(notes4()).toEqual(["The results appear here when the review ends."]);
    expect(input().disabled).toBe(true);
    expect(button().disabled).toBe(true);
    await step(1000);
    expect(running.mock.calls).toHaveLength(4);
    expect(status().querySelector("p")?.textContent).toBe("Reviewing: 6 of 12 requirements processed.");

    cleanup();
    const pending = answers(NONE, CONFLICT, PENDING);
    await show();
    choose(file);
    await send();

    expect(pending.mock.calls).toHaveLength(3);
    expectOutcome("warning", warning);
    expect(input().disabled).toBe(true);
    expect(button().disabled).toBe(true);

    cleanup();
    answers(NONE, CONFLICT, REFUSE);
    await show();
    choose(file);
    await send();

    expect(outcome().querySelectorAll(".notice")).toHaveLength(1);
    expectOutcome("error", "The application did not respond. Check that it is still running, then try again.");
    expect(input().disabled).toBe(false);
    expect(status().textContent).toBe("");
    expect(notes4()).toEqual(["No results yet. Upload a file in section 3."]);
  });

  it("reports an unexpected answer as an internal error", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    for (const answer of [INTERNAL, STATUS418, TEXT(422), TEXT(503), TEXT(202)]) {
      const fetchMock = answers(NONE, answer);
      await show();
      const before = input();
      choose(file);
      await send();
      await step(5000);

      expectFocus(expectOutcome(
        "error",
        "An internal error occurred. Try again; if it happens again, restart the application.",
      ));
      expectReset(before, false);
      expect(status().textContent).toBe("");
      expect(notes4()).toEqual(["No results yet. Upload a file in section 3."]);
      expect(fetchMock.mock.calls).toHaveLength(2);
      cleanup();
    }
  });

  it("reports a refused request", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(NONE, FORBIDDEN);
    await show();
    const before = input();
    choose(file);
    await send();
    expectFocus(expectOutcome("error", "The request was refused. Reload the page and try again."));
    expectReset(before, false);
  });

  it("reports an upload without an answer", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    const fetchMock = answers(NONE, REFUSE);
    await show();
    const before = input();
    choose(file);
    await send();
    await step(5000);
    expectFocus(expectOutcome("error", "The application did not respond. Check that it is still running, then try again."));
    expectReset(before, false);
    expect(fetchMock.mock.calls).toHaveLength(2);
  });

  it("replaces the first request error", async () => {
    vi.useFakeTimers();
    const file = new File(["x"], "requirements.xlsx");
    answers(REFUSE, INVALID([{ code: "V02" }], 1));
    await show();
    expectOutcome("error", "The application did not respond. Check that it is still running, then try again.");
    expect(input().disabled).toBe(false);
    choose(file);
    await send();

    expect(outcome().children).toHaveLength(1);
    expect(outcome().querySelectorAll(".notice")).toHaveLength(1);
    expect(outcome().querySelector("p")?.textContent).toBe("1 error found. Fix it in the file and upload it again.");
  });
});
