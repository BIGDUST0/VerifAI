import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { VerificationMethod } from "../template/validate";
import { CHECKLIST_VERSION, SYSTEM_PROMPT_VERSION } from "./prompt";
import { reviewResponseSchema, type RequirementReview } from "./response";
import type { BatchReview, ReviewItem } from "./reviewer";

export const VERDICT_MEMORY_PATH = path.join(process.cwd(), "data", "verdict-memory.json");
const renamePause = new Int32Array(new SharedArrayBuffer(4));

export type StoredVerdict = { model: string; review: RequirementReview };

type VerdictMemory = Record<string, StoredVerdict>;

export function verdictKey(parts: {
  text: string;
  verificationMethods: VerificationMethod[];
  checklistVersion: number;
  model: string;
  systemPromptVersion: number;
}): string {
  const sortedMethods = [...parts.verificationMethods].sort();
  const input = JSON.stringify([
    parts.text, sortedMethods, parts.checklistVersion, parts.model, parts.systemPromptVersion,
  ]);
  return createHash("sha256").update(input, "utf8").digest("hex");
}

function itemKey(model: string, item: ReviewItem): string {
  return verdictKey({
    text: item.text,
    verificationMethods: item.verificationMethods,
    checklistVersion: CHECKLIST_VERSION,
    model,
    systemPromptVersion: SYSTEM_PROMPT_VERSION,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readMemory(filePath: string): VerdictMemory {
  let memory: unknown;
  try {
    memory = JSON.parse(readFileSync(filePath, "utf8"));
  } catch {
    return {};
  }
  if (!isRecord(memory)) return {};

  for (const [key, entry] of Object.entries(memory)) {
    if (!/^[0-9a-f]{64}$/.test(key) || !isRecord(entry) || Object.keys(entry).length !== 2 ||
        typeof entry.model !== "string") {
      return {};
    }
    const { review } = entry;
    if (!isRecord(review) || Object.hasOwn(review, "index") ||
        !reviewResponseSchema.safeParse({ reviews: [{ index: 1, ...review }] }).success) {
      return {};
    }
  }
  return memory as VerdictMemory;
}

export function recallVerdicts(filePath: string, model: string, items: ReviewItem[]): (StoredVerdict | null)[] {
  const memory = readMemory(filePath);
  return items.map((item) => memory[itemKey(model, item)] ?? null);
}

export function rememberVerdicts(filePath: string, model: string, items: ReviewItem[], batch: BatchReview): void {
  const { model: answeringModel, outcomes } = batch;
  if (answeringModel === null || !outcomes.some((outcome) => outcome.ok)) return;

  const memory = readMemory(filePath);
  for (const [index, outcome] of outcomes.entries()) {
    if (outcome.ok) {
      memory[itemKey(model, items[index])] = { model: answeringModel, review: outcome.review };
    }
  }

  const temporaryPath = filePath + ".tmp";
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(temporaryPath, JSON.stringify(memory));
  for (let attempt = 1; ; attempt++) {
    try {
      renameSync(temporaryPath, filePath);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException | null | undefined)?.code;
      if (attempt === 11 || (code !== "EPERM" && code !== "EACCES" && code !== "EBUSY")) {
        throw error;
      }
      Atomics.wait(renamePause, 0, 0, 50);
    }
  }
}
