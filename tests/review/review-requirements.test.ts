import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { describe, expect, it, vi } from "vitest";
import { FAKE_RECORDINGS, fakeReviewRequirements } from "../../src/review/fake";
import { buildReviewRequest, SYSTEM_PROMPT } from "../../src/review/prompt";
import { reviewResponseSchema } from "../../src/review/response";
import {
  anthropicClientOptions,
  claudeReviewRequirements,
  createClaudeReviewer,
  reviewRequirements,
  selectReviewer,
  type CreateMessage,
} from "../../src/review/review-requirements";
import type { ReviewItem } from "../../src/review/reviewer";

type BetaMessage = Anthropic.Beta.Messages.BetaMessage;

const ITEM_OK: ReviewItem = {
  id: "REQ-1",
  text: "The system shall start within 5 s of power-on.",
  verificationMethods: ["T"],
  codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" },
};
const ITEM_NO_METHOD: ReviewItem = {
  id: "REQ-2",
  text: "The system shall store 30 days of telemetry data.",
  verificationMethods: [],
  codeChecks: { C1: "PASS", C2: "PASS", C3: "FAIL" },
};
const ITEMS = [ITEM_OK, ITEM_NO_METHOD];
const okRecording = FAKE_RECORDINGS[ITEM_OK.text];
const noMethodRecording = FAKE_RECORDINGS[ITEM_NO_METHOD.text];
if (okRecording.kind !== "review" || noMethodRecording.kind !== "review") {
  throw new Error("Expected recorded reviews for both test items");
}
const REVIEW_OK = okRecording.review;
const REVIEW_NO_METHOD = noMethodRecording.review;
const VALID_JSON = JSON.stringify({
  reviews: [{ index: 1, ...REVIEW_OK }, { index: 2, ...REVIEW_NO_METHOD }],
});
const VALID_OUTCOMES = [{ ok: true, review: REVIEW_OK }, { ok: true, review: REVIEW_NO_METHOD }];
const SCHEMA_OUTCOMES = [{ ok: false, reason: "schema" }, { ok: false, reason: "schema" }];
const ERROR_RESULT = {
  model: null,
  outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }],
};

function message(stopReason: BetaMessage["stop_reason"], content: object[], model = "claude-opus-5-5"): BetaMessage {
  return {
    id: "msg_test",
    type: "message",
    role: "assistant",
    model,
    content,
    stop_reason: stopReason,
    stop_sequence: null,
    usage: { input_tokens: 1, output_tokens: 1 },
  } as BetaMessage;
}

function text(t: string) {
  return { type: "text", text: t };
}

function recording(response: BetaMessage) {
  const calls: Parameters<CreateMessage>[0][] = [];
  const createMessage: CreateMessage = async (params) => {
    calls.push(params);
    return response;
  };
  return { calls, createMessage };
}

describe("createClaudeReviewer", () => {
  it("sends one request with the model, fallback, cached system prompt, request message and output format", async () => {
    const { calls, createMessage } = recording(message("end_turn", [text(VALID_JSON)]));
    await createClaudeReviewer(createMessage)(ITEMS);

    expect(calls).toEqual([{
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: buildReviewRequest(ITEMS) }],
      output_config: {
        effort: "high",
        format: { type: "json_schema", schema: betaZodOutputFormat(reviewResponseSchema).schema },
      },
    }]);
  });

  it("returns the validated reviews of a complete response", async () => {
    const { createMessage } = recording(message("end_turn", [
      { type: "thinking", thinking: "", signature: "sig" },
      text(VALID_JSON),
    ]));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual({
      model: "claude-opus-5-5", outcomes: VALID_OUTCOMES,
    });
  });

  it("reports the model that answered after a fallback", async () => {
    const { createMessage } = recording(message("end_turn", [
      { type: "fallback", from: { model: "claude-opus-5-5" }, to: { model: "claude-opus-5" } },
      text(VALID_JSON),
    ], "claude-opus-5"));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual({
      model: "claude-opus-5", outcomes: VALID_OUTCOMES,
    });
  });

  it("joins the text blocks in order", async () => {
    const { createMessage } = recording(message("end_turn", [
      text(VALID_JSON.slice(0, 20)), text(VALID_JSON.slice(20)),
    ]));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual({
      model: "claude-opus-5-5", outcomes: VALID_OUTCOMES,
    });
  });

  it("marks every requirement refused when the model refuses", async () => {
    const { createMessage } = recording(message("refusal", []));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual({
      model: "claude-opus-5-5",
      outcomes: [{ ok: false, reason: "refusal" }, { ok: false, reason: "refusal" }],
    });
  });

  it("rejects a response that did not end with end_turn", async () => {
    const { createMessage } = recording(message("max_tokens", [text(VALID_JSON)]));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual({
      model: "claude-opus-5-5", outcomes: SCHEMA_OUTCOMES,
    });
  });

  it("rejects a response whose text is not JSON", async () => {
    const { createMessage } = recording(message("end_turn", [text("not json")]));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual({
      model: "claude-opus-5-5", outcomes: SCHEMA_OUTCOMES,
    });
  });

  it("applies the response rules to each requirement", async () => {
    const invalidReview = JSON.stringify({
      reviews: [{ index: 1, ...REVIEW_OK }, { index: 2, ...REVIEW_NO_METHOD, methodRationale: null }],
    });
    const { createMessage } = recording(message("end_turn", [text(invalidReview)]));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual({
      model: "claude-opus-5-5",
      outcomes: [{ ok: true, review: REVIEW_OK }, { ok: false, reason: "rule", rule: 5 }],
    });
  });

  it("marks every requirement as error when the request fails", async () => {
    const createMessage: CreateMessage = () => Promise.reject(new Error("network down"));
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual(ERROR_RESULT);
  });

  it("marks every requirement as error when the request throws", async () => {
    const createMessage: CreateMessage = () => { throw new Error("no key"); };
    expect(await createClaudeReviewer(createMessage)(ITEMS)).toEqual(ERROR_RESULT);
  });

  it("sends nothing for an empty group", async () => {
    const { calls, createMessage } = recording(message("end_turn", [text(VALID_JSON)]));
    expect(await createClaudeReviewer(createMessage)([])).toEqual({ model: null, outcomes: [] });
    expect(calls).toEqual([]);
  });
});

describe("selectReviewer", () => {
  it("selects the simulated AI when REVIEWER_FAKE_AI is 1", () => {
    const env: Partial<NodeJS.ProcessEnv> = { REVIEWER_FAKE_AI: "1" };
    expect(selectReviewer(env as NodeJS.ProcessEnv)).toBe(fakeReviewRequirements);
  });

  it("selects Claude for any other value", () => {
    for (const env of [{}, { REVIEWER_FAKE_AI: "0" }, { REVIEWER_FAKE_AI: "true" }, { REVIEWER_FAKE_AI: " 1" }]) {
      expect(selectReviewer(env as NodeJS.ProcessEnv)).toBe(claudeReviewRequirements);
    }
  });
});

describe("anthropicClientOptions", () => {
  it("returns the trimmed key and the Anthropic API host", () => {
    const environments: Partial<NodeJS.ProcessEnv>[] = [
      { ANTHROPIC_API_KEY: " sk-test " },
      { ANTHROPIC_API_KEY: "sk-test", ANTHROPIC_AUTH_TOKEN: "tok", ANTHROPIC_BASE_URL: "https://other.example" },
    ];
    for (const env of environments) {
      expect(anthropicClientOptions(env as NodeJS.ProcessEnv)).toEqual({
        apiKey: "sk-test",
        baseURL: "https://api.anthropic.com",
      });
    }
  });

  it("returns null without a key", () => {
    const environments: Partial<NodeJS.ProcessEnv>[] = [
      {},
      { ANTHROPIC_API_KEY: "" },
      { ANTHROPIC_API_KEY: "   " },
      { ANTHROPIC_AUTH_TOKEN: "tok" },
    ];
    for (const env of environments) {
      expect(anthropicClientOptions(env as NodeJS.ProcessEnv)).toEqual(null);
    }
  });
});

describe("reviewRequirements", () => {
  it("uses the simulated AI when REVIEWER_FAKE_AI is 1 at call time", async () => {
    vi.stubEnv("REVIEWER_FAKE_AI", "1");
    try {
      expect(await reviewRequirements([ITEM_OK])).toEqual({
        model: "fake-model", outcomes: [{ ok: true, review: REVIEW_OK }],
      });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("fails without a key and sends nothing", async () => {
    vi.stubEnv("REVIEWER_FAKE_AI", "0");
    vi.stubEnv("ANTHROPIC_API_KEY", "   ");
    vi.stubEnv("ANTHROPIC_AUTH_TOKEN", "tok");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network disabled in tests"));
    try {
      expect(await reviewRequirements([ITEM_OK])).toEqual({
        model: null, outcomes: [{ ok: false, reason: "error" }],
      });
      expect(fetchSpy.mock.calls.length).toEqual(0);
    } finally {
      vi.unstubAllEnvs();
      vi.restoreAllMocks();
    }
  });

  it("sends only the ANTHROPIC_API_KEY credential to the Anthropic API whatever ANTHROPIC_CUSTOM_HEADERS holds", async () => {
    vi.stubEnv("REVIEWER_FAKE_AI", "0");
    vi.stubEnv("ANTHROPIC_API_KEY", "sk-test");
    vi.stubEnv("ANTHROPIC_BASE_URL", "https://other.example");
    vi.stubEnv(
      "ANTHROPIC_CUSTOM_HEADERS",
      "X-Api-Key: other1\nx-api-key: other2\nAuthorization: Bearer other3\nauthorization: Bearer other4",
    );
    const requests: { url: string; headers: Headers }[] = [];
    const responseText = JSON.stringify({ reviews: [{ index: 1, ...REVIEW_OK }] });
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
      requests.push({ url: String(url), headers: new Headers(init?.headers) });
      return new Response(JSON.stringify(message("end_turn", [text(responseText)])), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
    try {
      expect(await reviewRequirements([ITEM_OK])).toEqual({
        model: "claude-opus-5-5", outcomes: [{ ok: true, review: REVIEW_OK }],
      });
      expect(fetchSpy.mock.calls.length).toEqual(1);
      const [{ url, headers }] = requests;
      expect(headers.get("authorization")).toEqual("Bearer sk-test");
      expect(headers.get("x-api-key")).toEqual(null);
      expect(new URL(url).origin).toEqual("https://api.anthropic.com");
    } finally {
      vi.unstubAllEnvs();
      vi.restoreAllMocks();
    }
  });
});
