"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewResponseSchema = void 0;
exports.validateReviewResponse = validateReviewResponse;
const zod_1 = require("zod");
const passFail = zod_1.z.enum(["PASS", "FAIL"]);
const judged = zod_1.z.strictObject({ result: passFail, finding: zod_1.z.string().nullable() });
const judgedWithNA = zod_1.z.strictObject({
    result: zod_1.z.enum(["PASS", "FAIL", "N/A"]),
    finding: zod_1.z.string().nullable(),
});
exports.reviewResponseSchema = zod_1.z.strictObject({
    reviews: zod_1.z.array(zod_1.z.strictObject({
        index: zod_1.z.int(),
        A1: judgedWithNA,
        A2: judged,
        A3: judged,
        A4: judged,
        A5: judged,
        A6: judgedWithNA,
        A7: judged,
        A8: judgedWithNA,
        S1: zod_1.z.strictObject({
            result: passFail,
            corrections: zod_1.z.array(zod_1.z.strictObject({ wrong: zod_1.z.string(), correct: zod_1.z.string() })),
        }),
        suggestedRequirements: zod_1.z.array(zod_1.z.string()),
        suggestedVerificationMethods: zod_1.z.array(zod_1.z.enum(["T", "A", "R", "I"])),
        methodRationale: zod_1.z.string().nullable(),
    })),
});
function notBlank(text) {
    return text !== null && text.trim() !== "";
}
function firstBrokenRule(review, checks) {
    const { A1, A2, A3, A4, A5, A6, A7, A8, S1 } = review;
    const judgedChecks = [A1, A2, A3, A4, A5, A6, A7, A8];
    if (judgedChecks.some(({ result, finding }) => result === "FAIL" ? !notBlank(finding) : finding !== null))
        return 1;
    const { corrections } = S1;
    const spellingFailed = S1.result === "FAIL";
    if (spellingFailed !== (corrections.length > 0) || corrections.some(({ wrong, correct }) => !notBlank(wrong) || !notBlank(correct) || wrong === correct))
        return 2;
    const noMethod = checks.C3 === "FAIL";
    if ((A8.result === "N/A") !== noMethod)
        return 3;
    const suggestions = review.suggestedRequirements;
    const hasFailure = checks.C1 === "FAIL" || checks.C2 === "FAIL" || noMethod ||
        spellingFailed || judgedChecks.some(({ result }) => result === "FAIL");
    if (hasFailure) {
        const countIsValid = A3.result === "FAIL" ? suggestions.length >= 2 : suggestions.length === 1;
        if (!countIsValid || suggestions.some((suggestion) => !notBlank(suggestion)))
            return 4;
    }
    else if (suggestions.length !== 0) {
        return 4;
    }
    const { suggestedVerificationMethods: methods, methodRationale } = review;
    if (noMethod || A8.result === "FAIL") {
        if (methods.length === 0 || new Set(methods).size !== methods.length || !notBlank(methodRationale))
            return 5;
    }
    else if (methods.length !== 0 || methodRationale !== null) {
        return 5;
    }
}
function validateReviewResponse(response, codeChecks) {
    const rejectGroup = () => codeChecks.map(() => ({ ok: false, reason: "schema" }));
    const parsed = exports.reviewResponseSchema.safeParse(response);
    if (!parsed.success || parsed.data.reviews.length !== codeChecks.length)
        return rejectGroup();
    const reviews = [...parsed.data.reviews].sort((left, right) => left.index - right.index);
    if (reviews.some((entry, position) => entry.index !== position + 1))
        return rejectGroup();
    return reviews.map(({ index, ...review }, position) => {
        const rule = firstBrokenRule(review, codeChecks[position]);
        return rule === undefined ? { ok: true, review } : { ok: false, reason: "rule", rule };
    });
}
