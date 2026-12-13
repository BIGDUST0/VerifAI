import { FAKE_MODEL, fakeReviewRequirements } from "D:/VSCode/Projects/AI Agents/src/review/fake";
import { runReview } from "D:/VSCode/Projects/AI Agents/src/review/job";
import { anthropicClientOptions, claudeReviewRequirements, REVIEW_MODEL } from "D:/VSCode/Projects/AI Agents/src/review/review-requirements";
import { validateUpload } from "D:/VSCode/Projects/AI Agents/src/template/validate";
export const MAX_UPLOAD_BYTES = 5242880;
export const MAX_REPORTED_ERRORS = 500;
export const MAX_REPORTED_ID_LENGTH = 100;
export const ALLOWED_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];
export function reviewSetup(env) {
    if (env.REVIEWER_FAKE_AI === "1") {
        return { reviewRequirements: fakeReviewRequirements, requestedModel: FAKE_MODEL };
    }
    if (anthropicClientOptions(env) !== null) {
        return { reviewRequirements: claudeReviewRequirements, requestedModel: REVIEW_MODEL };
    }
    return null;
}
async function readUpload(request) {
    const contentLength = request.headers.get("content-length");
    if (contentLength !== null && Number(contentLength) > MAX_UPLOAD_BYTES)
        return null;
    if (request.body === null)
        return new ArrayBuffer(0);
    const reader = request.body.getReader();
    const chunks = [];
    let size = 0;
    try {
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            size += value.byteLength;
            if (size > MAX_UPLOAD_BYTES) {
                void reader.cancel().catch(() => {
                    // A cancellation failure does not change the upload size rejection.
                });
                return null;
            }
            chunks.push(value);
        }
    }
    finally {
        reader.releaseLock();
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return bytes.buffer;
}
function shortenId(id) {
    return id.length > MAX_REPORTED_ID_LENGTH ? id.slice(0, MAX_REPORTED_ID_LENGTH) + "…" : id;
    let count = 0;
    let end = 0;
    for (const character of id) {
        if (count === MAX_REPORTED_ID_LENGTH)
            return id.slice(0, end) + "…";
        count++;
        end += character.length;
    }
    return id;
}
function reportedError(error) {
    const result = { ...error };
    if (result.id !== undefined)
        result.id = shortenId(result.id);
    if (result.duplicateOfId !== undefined)
        result.duplicateOfId = shortenId(result.duplicateOfId);
    return result;
}
export function createReviewHandlers(options) {
    let lastReview = null;
    return {
        async POST(request) {
            const origin = request.headers.get("origin");
            if (!ALLOWED_ORIGINS.some((allowed) => allowed === origin)) {
                return Response.json({ result: "forbidden_origin" }, { status: 403 });
            }
            const bytes = await readUpload(request);
            if (bytes === null) {
                return Response.json({ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 }, { status: 422 });
            }
            let validation;
            try {
                validation = await validateUpload(bytes);
            }
            catch {
                return Response.json({ result: "internal_error" }, { status: 500 });
            }
            if (!validation.ok) {
                const { errors } = validation;
                return Response.json({
                    result: "invalid",
                    errors: errors.slice(0, MAX_REPORTED_ERRORS).map(reportedError),
                    errorCount: errors.length,
                }, { status: 422 });
            }
            const setup = options.getSetup();
            const total = validation.requirements.length;
            if (setup === null) {
                return Response.json({ result: "missing_api_key", total }, { status: 503 });
            }
            if (lastReview?.state === "running") {
                return Response.json({ result: "review_running" }, { status: 409 });
            }
            const review = { state: "running", processed: 0, total, results: null };
            lastReview = review;
            void runReview(validation.requirements, {
                reviewRequirements: setup.reviewRequirements,
                requestedModel: setup.requestedModel,
                memoryPath: options.memoryPath,
                onProgress: ({ processed, total }) => {
                    review.processed = processed;
                    review.total = total;
                },
            }).then((results) => {
                review.results = results;
                review.state = "done";
            }, () => {
                review.state = "failed";
            });
            return Response.json({ result: "started", total }, { status: 202 });
        },
        GET() {
            if (lastReview === null)
                return Response.json({ state: "none" }, { status: 200 });
            const { state, processed, total, results } = lastReview;
            return Response.json(state === "done" ? { state, processed, total, results } : { state, processed, total }, { status: 200 });
        },
    };
}
