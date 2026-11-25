"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fakeReviewRequirements = exports.FAKE_RECORDINGS = exports.FAKE_MODEL = void 0;
const response_1 = require("./response.cjs");
exports.FAKE_MODEL = "fake-model";
const pass = { result: "PASS", finding: null };
const recorded = (changes) => ({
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
exports.FAKE_RECORDINGS = {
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
const fakeReviewRequirements = async (items) => {
    const reviews = [];
    let refused = false;
    let malformed = false;
    for (const [position, { text }] of items.entries()) {
        const recording = Object.hasOwn(exports.FAKE_RECORDINGS, text) ? exports.FAKE_RECORDINGS[text] : undefined;
        if (!recording || recording.kind === "error") {
            return { model: null, outcomes: items.map(() => ({ ok: false, reason: "error" })) };
        }
        if (recording.kind === "refusal") {
            refused = true;
        }
        else if (recording.kind === "malformed") {
            malformed = true;
        }
        else {
            reviews.push({ index: position + 1, ...recording.review });
        }
    }
    if (refused) {
        return { model: exports.FAKE_MODEL, outcomes: items.map(() => ({ ok: false, reason: "refusal" })) };
    }
    const codeChecks = items.map((item) => item.codeChecks);
    const response = { reviews: malformed ? "malformed" : reviews };
    return { model: exports.FAKE_MODEL, outcomes: (0, response_1.validateReviewResponse)(response, codeChecks) };
};
exports.fakeReviewRequirements = fakeReviewRequirements;
