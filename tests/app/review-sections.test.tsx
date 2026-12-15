// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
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
const STATUS500 = async () => Response.json({}, { status: 500 });
const UNKNOWN = async () => Response.json({ state: "paused" });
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

function expectNotice(parent: Element | null, kind: string, text: string) {
  const notices = parent?.querySelectorAll(".notice.notice--" + kind);
  expect(notices).toHaveLength(1);
  const notice = notices?.[0];
  expect(notice?.querySelector("p")?.textContent).toBe(text);
  return notice;
}

function expectFirstRequestError() {
  expectNotice(
    section3().querySelector("#outcome"),
    "error",
    "The application did not respond. Check that it is still running, then try again.",
  );
  expect(status().textContent).toBe("");
  expect(notes4()).toEqual(["No results yet. Upload a file in section 3."]);
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("review sections", () => {
  it("asks for the state once on load", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(PENDING);
    await show();
    expect(fetchMock.mock.calls).toHaveLength(1);
    expect(fetchMock.mock.calls[0]).toEqual(["/reviews", { cache: "no-store" }]);
    expect(status().textContent).toBe("");
    expect(section4().children).toHaveLength(1);
  });

  it("keeps the order of section 3", async () => {
    vi.useFakeTimers();
    for (const missingKey of [true, false]) {
      answers(NONE);
      await show(missingKey);
      const children = Array.from(section3().children);
      expect(children).toHaveLength(missingKey ? 6 : 5);
      expect(children[0].tagName).toBe("H2");
      if (missingKey) {
        expect(children[1].classList.contains("notice")).toBe(true);
        expect(children[1].classList.contains("notice--warning")).toBe(true);
      }
      const [picker, note, outcome, progress] = children.slice(missingKey ? 2 : 1);
      expect(picker.tagName).toBe("DIV");
      expect(picker.classList.contains("picker")).toBe(true);
      expect(note.tagName).toBe("P");
      expect(note.classList.contains("note")).toBe(true);
      expect(outcome.tagName).toBe("DIV");
      expect(outcome.id).toBe("outcome");
      expect(progress.tagName).toBe("DIV");
      expect(progress.id).toBe("progress");
      expect(progress.getAttribute("role")).toBe("status");
      cleanup();
    }
  });

  it("shows no review", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(NONE);
    await show();
    await step(5000);
    expect(status().textContent).toBe("");
    expect(notes4()).toEqual(["No results yet. Upload a file in section 3."]);
    expect(fetchMock.mock.calls).toHaveLength(1);
  });

  it("shows a running review and asks again every second", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(RUN(0, 120), RUN(40, 120));
    await show();
    expect(status().querySelector("p")?.textContent).toBe("Reviewing: 0 of 120 requirements processed.");
    const bar = status().querySelector("progress");
    expect(bar?.getAttribute("max")).toBe("120");
    expect(bar?.getAttribute("value")).toBe("0");
    expect(bar?.getAttribute("aria-label")).toBe("Review progress");
    expect(notes4()).toEqual(["The results appear here when the review ends."]);
    await step(999);
    expect(fetchMock.mock.calls).toHaveLength(1);
    await step(1);
    expect(fetchMock.mock.calls).toHaveLength(2);
    expect(status().querySelector("p")?.textContent).toBe("Reviewing: 40 of 120 requirements processed.");
    expect(status().querySelector("progress")?.getAttribute("value")).toBe("40");
  });

  it("shows the end of a review", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(RUN(10, 12), DONE(12));
    await show();
    await step(1000);
    expect(status().querySelector("progress")).toBeNull();
    expectNotice(status(), "success", "Last review complete: 12 requirements. The results are in section 4.");
    expect(notes4()).toEqual(["Results of the last review since the application started."]);
    await step(5000);
    expect(fetchMock.mock.calls).toHaveLength(2);
  });

  it("uses the singular for one requirement", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(DONE(1));
    await show();
    await step(5000);
    expectNotice(status(), "success", "Last review complete: 1 requirement. The results are in section 4.");
    expect(fetchMock.mock.calls).toHaveLength(1);
  });

  it("shows a review without requirements", async () => {
    vi.useFakeTimers();
    answers(DONE(0));
    await show();
    expectNotice(status(), "success", "Last review complete: 0 requirements. The results are in section 4.");
    expect(notes4()).toEqual(["The last review had no requirements."]);
  });

  it("shows a failed review", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(RUN(3, 12), FAILED(3, 12));
    await show();
    await step(1000);
    await step(5000);
    expectNotice(
      status(), "error",
      "The review stopped because of an internal error. Upload the file again to restart it: the verdicts already saved in the verdict memory are reused, not paid for again.",
    );
    expect(status().querySelector("progress")).toBeNull();
    expect(notes4()).toEqual(["No results: the last review stopped (see section 3)."]);
    expect(fetchMock.mock.calls).toHaveLength(2);
  });

  it("shows a lost review", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(RUN(3, 12), NONE);
    await show();
    await step(1000);
    await step(5000);
    expectNotice(
      status(), "warning",
      "The review in progress was lost because the application stopped. Upload the file again: the verdicts already saved are not paid for again.",
    );
    expect(status().querySelector("progress")).toBeNull();
    expect(notes4()).toEqual(["No results yet. Upload a file in section 3."]);
    expect(fetchMock.mock.calls).toHaveLength(2);
  });

  it("keeps asking when a request fails during a review", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(RUN(0, 12), REFUSE, STATUS500, RUN(5, 12));
    await show();
    await step(1000);
    expect(fetchMock.mock.calls).toHaveLength(2);
    expect(status().querySelector("p")?.textContent).toBe("Reviewing: 0 of 12 requirements processed.");
    const bar = status().querySelector("progress");
    expect(bar?.getAttribute("value")).toBe("0");
    const warning = expectNotice(status(), "warning", "The application is not responding. Retrying…");
    expect(bar?.nextElementSibling).toBe(warning);
    await step(1000);
    expect(fetchMock.mock.calls).toHaveLength(3);
    expectNotice(status(), "warning", "The application is not responding. Retrying…");
    await step(1000);
    expect(fetchMock.mock.calls).toHaveLength(4);
    expect(status().querySelectorAll(".notice")).toHaveLength(0);
    expect(status().querySelector("p")?.textContent).toBe("Reviewing: 5 of 12 requirements processed.");
  });

  it("reports a failed first request", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(REFUSE);
    await show();
    await step(5000);
    expectFirstRequestError();
    expect(fetchMock.mock.calls).toHaveLength(1);
  });

  it("treats an unknown state as a failed first request", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(UNKNOWN);
    await show();
    await step(5000);
    expectFirstRequestError();
    expect(fetchMock.mock.calls).toHaveLength(1);
  });

  it("stops asking when it is removed", async () => {
    vi.useFakeTimers();
    const fetchMock = answers(RUN(0, 12));
    const { unmount } = await show();
    unmount();
    await step(5000);
    expect(fetchMock.mock.calls).toHaveLength(1);
  });
});
