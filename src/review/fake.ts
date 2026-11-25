import { validateReviewResponse, type RequirementReview, type ReviewEntry } from "./response";
import type { ReviewRequirements } from "./reviewer";

export const FAKE_MODEL = "fake-model";
export type FakeRecording =
  | { kind: "review"; review: RequirementReview }
  | { kind: "error" }
  | { kind: "refusal" }
  | { kind: "malformed" };

const pass = { result: "PASS", finding: null } as const;
const recorded = (changes: Partial<RequirementReview>): FakeRecording => ({
  kind: "review",
  review: {
    A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
    S1: { result: "PASS", corrections: [] },
    suggestedRequirements: [],
    suggestedVerificationMethods: [],
    methodRationale: null,
    ...changes,
  },
});

export const FAKE_RECORDINGS: Readonly<Record<string, FakeRecording>> = {
  "The system shall start within 5 s of power-on.": recorded({}),
  "The system shall provide a rapid response to user commands.": recorded({
    A1: { result: "FAIL", finding: "The response time is not quantified." },
    A2: { result: "FAIL", finding: "\"Rapid\" can be read in more than one way." },
    A5: { result: "FAIL", finding: "Without a time limit the requirement cannot be verified." },
    suggestedRequirements: ["The system shall respond to each user command within [TBD: maximum response time]."],
  }),
  "The system shall log every error and shall send an alert to the operator.": recorded({
    A3: { result: "FAIL", finding: "It combines two requirements: logging errors and alerting the operator." },
    suggestedRequirements: [
      "The system shall log every error.",
      "The system shall send an alert to the operator for every error.",
    ],
  }),
  "The system shall recieve telemetry at 10 Hz ± 0.5 Hz.": recorded({
    S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] },
    suggestedRequirements: ["The system shall receive telemetry at 10 Hz ± 0.5 Hz."],
  }),
  "The system shall store 30 days of telemetry data.": recorded({
    A8: { result: "N/A", finding: null },
    suggestedRequirements: ["The system shall store 30 days of telemetry data."],
    suggestedVerificationMethods: ["A", "T"],
    methodRationale: "Storage capacity is shown by analysis and confirmed by test.",
  }),
  "Fake AI: the request fails.": { kind: "error" },
  "Fake AI: the model refuses.": { kind: "refusal" },
  "Fake AI: the response is malformed.": { kind: "malformed" },
  "Fake AI: a finding is missing.": recorded({
    A2: { result: "FAIL", finding: null },
    suggestedRequirements: ["S"],
  }),
};

export const fakeReviewRequirements: ReviewRequirements = async (items) => {
  const reviews: ReviewEntry[] = [];
  let refused = false;
  let malformed = false;
  for (const [position, { text }] of items.entries()) {
    const recording = Object.hasOwn(FAKE_RECORDINGS, text) ? FAKE_RECORDINGS[text] : undefined;
    if (!recording || recording.kind === "error") {
      return { model: null, outcomes: items.map(() => ({ ok: false, reason: "error" })) };
    }
    if (recording.kind === "refusal") {
      refused = true;
    } else if (recording.kind === "malformed") {
      malformed = true;
    } else {
      reviews.push({ index: position + 1, ...recording.review });
    }
  }

  if (refused) {
    return { model: FAKE_MODEL, outcomes: items.map(() => ({ ok: false, reason: "refusal" })) };
  }

  const codeChecks = items.map((item) => item.codeChecks);
  const response = { reviews: malformed ? "malformed" : reviews };
  return { model: FAKE_MODEL, outcomes: validateReviewResponse(response, codeChecks) };
};
