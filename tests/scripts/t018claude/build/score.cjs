"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STATUS_THRESHOLDS = void 0;
exports.statusFor = statusFor;
exports.scoreRequirement = scoreRequirement;
exports.STATUS_THRESHOLDS = { yellowFrom: 60, greenFrom: 85 };
function statusFor(score, s1Failed) {
    if (s1Failed || score < exports.STATUS_THRESHOLDS.yellowFrom)
        return "RED";
    if (score < exports.STATUS_THRESHOLDS.greenFrom)
        return "YELLOW";
    return "GREEN";
}
function scoreRequirement(codeChecks, aiChecks) {
    if (aiChecks === null)
        return { status: "NOT EVALUATED", score: null };
    const { C1, C2, C3 } = codeChecks;
    const { A1, A2, A3, A4, A5, A6, A7, A8, S1 } = aiChecks;
    let pass = 0;
    let total = 0;
    for (const outcome of [C1, C2, C3, A1, A2, A3, A4, A5, A6, A7, A8, S1]) {
        if (outcome === "N/A")
            continue;
        total++;
        if (outcome === "PASS")
            pass++;
    }
    const score = Math.floor((200 * pass + total) / (2 * total));
    return { status: statusFor(score, S1 === "FAIL"), score };
}
