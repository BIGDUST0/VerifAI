import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildReviewRequest, SYSTEM_PROMPT, SYSTEM_PROMPT_VERSION } from "../../src/review/prompt";
import type { ReviewItem } from "../../src/review/reviewer";

describe("prompt", () => {
  it("holds the reviewed system prompt", () => {
    const hash = createHash("sha256").update(SYSTEM_PROMPT, "utf8").digest("hex");
    expect(hash).toBe("0d1a9dcdc36eea5d3c6484a1f6830d01e1b2bb383a40d79f12ac6c0c34eece48");
  });

  it("numbers the system prompt", () => {
    expect(SYSTEM_PROMPT_VERSION).toBe(1);
  });

  it("numbers the requirements of a group", () => {
    const result = buildReviewRequest([
      {
        id: "REQ-1",
        text: "The system shall start within 5 s of power-on.",
        verificationMethods: ["T"],
        codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" },
      },
      {
        id: "REQ-2",
        text: "The system shall store 30 days of telemetry data.",
        verificationMethods: [],
        codeChecks: { C1: "PASS", C2: "PASS", C3: "FAIL" },
      },
    ]);

    expect(result).toBe(
      '[{"index":1,"id":"REQ-1","text":"The system shall start within 5 s of power-on.","verificationMethods":["T"],"codeChecks":{"C1":"PASS","C2":"PASS","C3":"PASS"}},{"index":2,"id":"REQ-2","text":"The system shall store 30 days of telemetry data.","verificationMethods":[],"codeChecks":{"C1":"PASS","C2":"PASS","C3":"FAIL"}}]',
    );
  });

  it("sends only the data the AI may receive", () => {
    const item = {
      id: "REQ-1",
      text: "T",
      verificationMethods: ["A", "T"],
      codeChecks: { C3: "PASS", C2: "FAIL", C1: "FAIL", forbiddenTerms: ["rapid"] },
      row: 7,
    } as ReviewItem;

    expect(buildReviewRequest([item])).toBe(
      '[{"index":1,"id":"REQ-1","text":"T","verificationMethods":["A","T"],"codeChecks":{"C1":"FAIL","C2":"FAIL","C3":"PASS"}}]',
    );
  });

  it("keeps the requirement text unchanged", () => {
    const text = 'He said "stop"\nnow ± 1';
    const result = buildReviewRequest([
      {
        id: "REQ-1",
        text,
        verificationMethods: ["T"],
        codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" },
      },
    ]);

    expect(JSON.parse(result)[0].text).toBe(text);
  });
});
