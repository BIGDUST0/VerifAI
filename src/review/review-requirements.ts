import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { fakeReviewRequirements } from "./fake";
import { buildReviewRequest, SYSTEM_PROMPT } from "./prompt";
import { reviewResponseSchema, validateReviewResponse } from "./response";
import type { BatchReview, ReviewRequirements } from "./reviewer";

export const REVIEW_MODEL = "claude-opus-5-5";
export const REVIEW_MAX_TOKENS = 16000;
export const REVIEW_EFFORT = "high";
export const FALLBACK_BETA = "server-side-fallback-2026-07-01";

export type CreateMessage = (
  params: Anthropic.Beta.Messages.MessageCreateParamsNonStreaming,
) => Promise<Anthropic.Beta.Messages.BetaMessage>;

export function createClaudeReviewer(createMessage: CreateMessage): ReviewRequirements {
  return async (items) => {
    if (items.length === 0) return { model: null, outcomes: [] };

    const rejectBatch = (model: string | null, reason: "error" | "refusal" | "schema"): BatchReview => ({
      model,
      outcomes: items.map(() => ({ ok: false, reason })),
    });

    let response: Anthropic.Beta.Messages.BetaMessage;
    try {
      const { type, schema } = betaZodOutputFormat(reviewResponseSchema);
      response = await createMessage({
        model: REVIEW_MODEL,
        max_tokens: REVIEW_MAX_TOKENS,
        betas: [FALLBACK_BETA],
        fallbacks: "default",
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: buildReviewRequest(items) }],
        output_config: { effort: REVIEW_EFFORT, format: { type, schema } },
      });
    } catch {
      return rejectBatch(null, "error");
    }

    const model = response?.model ?? null;
    if (response?.stop_reason === "refusal") return rejectBatch(model, "refusal");
    if (response?.stop_reason !== "end_turn") return rejectBatch(model, "schema");

    try {
      const text = response.content.filter((block) => block.type === "text").map((block) => block.text).join("");
      const parsed: unknown = JSON.parse(text);
      return { model, outcomes: validateReviewResponse(parsed, items.map((item) => item.codeChecks)) };
    } catch {
      return rejectBatch(model, "schema");
    }
  };
}

export function anthropicClientOptions(env: NodeJS.ProcessEnv): { apiKey: string; baseURL: string } | null {
  const apiKey = env.ANTHROPIC_API_KEY?.trim();
  return apiKey ? { apiKey, baseURL: "https://api.anthropic.com" } : null;
}

let client: Anthropic | undefined;
export const claudeReviewRequirements: ReviewRequirements = createClaudeReviewer((params) => {
  const options = anthropicClientOptions(process.env);
  if (options === null) throw new Error("ANTHROPIC_API_KEY is not set");
  client ??= new Anthropic(options);
  return client.beta.messages.create(params, {
    headers: { Authorization: "Bearer " + options.apiKey, "X-Api-Key": null },
  });
});

export function selectReviewer(env: NodeJS.ProcessEnv): ReviewRequirements {
  return env.REVIEWER_FAKE_AI === "1" ? fakeReviewRequirements : claudeReviewRequirements;
}

export const reviewRequirements: ReviewRequirements = (items) => selectReviewer(process.env)(items);
