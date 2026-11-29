import { runCodeChecks } from "D:/VSCode/Projects/AI Agents/src/checks/code-checks";
import { scoreRequirement } from "D:/VSCode/Projects/AI Agents/src/checks/score";
import { recallVerdicts, rememberVerdicts } from "D:/VSCode/Projects/AI Agents/src/review/verdict-memory";
export const REVIEW_GROUP_SIZE = 10;
export async function runReview(requirements, options) {
    const total = requirements.length;
    const codeChecks = requirements.map(runCodeChecks);
    const items = requirements.map(({ id, text, verificationMethods }, index) => {
        const { C1, C2, C3 } = codeChecks[index];
        return { id, text, verificationMethods, codeChecks: { C1, C2, C3, forbiddenTerms: codeChecks[index].forbiddenTerms } };
    });
    const recalled = recallVerdicts(options.memoryPath, options.requestedModel, items);
    const evaluations = [];
    const pending = [];
    for (const [index, stored] of recalled.entries()) {
        if (stored) {
            evaluations[index] = {
                review: stored.review, source: "memory", model: stored.model, notEvaluatedReason: null,
            };
        }
        else {
            pending.push(index);
        }
    }
    let processed = total - pending.length;
    options.onProgress({ processed, total });
    for (let start = 0; start < pending.length; start += REVIEW_GROUP_SIZE) {
        const group = pending.slice(start, start + REVIEW_GROUP_SIZE);
        const groupItems = group.map((index) => items[index]);
        const batch = await options.reviewRequirements(groupItems);
        for (const [position, index] of group.entries()) {
            const outcome = batch.outcomes[position];
            evaluations[index] = outcome.ok
                ? { review: outcome.review, source: "ai", model: batch.model, notEvaluatedReason: null }
                : { review: null, source: null, model: null, notEvaluatedReason: outcome.reason };
        }
        try {
            rememberVerdicts(options.memoryPath, options.requestedModel, groupItems, batch);
        }
        catch {
            // A memory write failure must not interrupt the review.
        }
        processed += group.length;
        options.onProgress({ processed, total });
    }
    return requirements.map(({ row, id, text, verificationMethods }, index) => {
        const evaluation = evaluations[index];
        const { review } = evaluation;
        const aiChecks = review === null ? null : {
            A1: review.A1.result,
            A2: review.A2.result,
            A3: review.A3.result,
            A4: review.A4.result,
            A5: review.A5.result,
            A6: review.A6.result,
            A7: review.A7.result,
            A8: review.A8.result,
            S1: review.S1.result,
        };
        return {
            row, id, text, verificationMethods, codeChecks: codeChecks[index],
            ...evaluation,
            ...scoreRequirement(items[index].codeChecks, aiChecks),
        };
    });
}
