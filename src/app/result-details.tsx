import { Fragment, type ReactNode } from "react";
import type { RequirementResult } from "../review/job";
import { diffWords } from "./word-diff";

const codeCheckOrder = ["C1", "C2", "C3"] as const;
const reviewCheckOrder = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "S1"] as const;
type FailedCheck = (typeof codeCheckOrder | typeof reviewCheckOrder)[number];

const notEvaluatedReasons = {
  schema: "The AI response could not be read: it was incomplete or not in the expected format.",
  rule: "The AI response for this requirement was inconsistent (for example, a failed check without an explanation) and was discarded.",
  error: "The AI service could not be reached, or it returned an error, after repeated attempts.",
  refusal: "The AI model declined to review this requirement.",
};

export function getFailedChecks({ codeChecks, review, status }: RequirementResult): FailedCheck[] {
  const failedCodeChecks = codeCheckOrder.filter((check) => codeChecks[check] === "FAIL");
  const failedReviewChecks = status === "NOT EVALUATED"
    ? []
    : reviewCheckOrder.filter((check) => review?.[check].result === "FAIL");
  return [...failedCodeChecks, ...failedReviewChecks];
}

export function ResultDetails({ result, failedChecks }: {
  result: RequirementResult;
  failedChecks: FailedCheck[];
}) {
  const { row, id, text, notEvaluatedReason, verificationMethods, codeChecks, review, status } = result;

  return (
    <tr className="row--open">
      <td colSpan={6} className="details-cell" id={"details-" + row}>
        <dl className="details">
          <dt>ID</dt>
          <dd className="data">{id}</dd>
          <dt>Requirement</dt>
          <dd className="data">{text}</dd>
          {notEvaluatedReason !== null && (
            <>
              <dt>Not evaluated</dt>
              <dd>
                {notEvaluatedReasons[notEvaluatedReason]}
                {" "}It is not stored in the verdict memory: the next review sends it to the AI again.
              </dd>
            </>
          )}
          <dt>Failed checks</dt>
          <dd>
            {failedChecks.length > 0 ? (
              <ul>
                {failedChecks.map((code) => {
                  let explanation: ReactNode;
                  switch (code) {
                    case "C1":
                      explanation = 'The text does not contain "shall".';
                      break;
                    case "C2":
                      explanation = "Forbidden terms: " + codeChecks.forbiddenTerms.join(", ") + ".";
                      break;
                    case "C3":
                      explanation = "No verification method declared.";
                      break;
                    case "S1":
                      explanation = review?.S1.corrections.map(({ wrong, correct }, index) => (
                        <Fragment key={index}>
                          {index > 0 && "; "}
                          <bdi className="data">{wrong}</bdi>
                          {" → "}
                          <bdi className="data">{correct}</bdi>
                        </Fragment>
                      ));
                      break;
                    default:
                      explanation = <bdi className="data">{review?.[code].finding}</bdi>;
                  }
                  return <li key={code}>{code}: {explanation}</li>;
                })}
              </ul>
            ) : <span className="muted">None</span>}
          </dd>
          {review !== null && (status === "RED" || status === "YELLOW") && review.suggestedRequirements.length > 0 && (
            <>
              <dt>Suggested requirement</dt>
              <dd>
                <p className="note">Highlighted words are new or changed compared with the original requirement.</p>
                {review.suggestedRequirements.map((suggestion, index) => (
                  <div key={index}>
                    {review.A3.result === "FAIL" && (
                      <>
                        <bdi className="data">{id}</bdi>
                        {"." + (index + 1) + " "}
                      </>
                    )}
                    <bdi className="data">
                      {diffWords(text, suggestion).map((part, partIndex) => (
                        part.changed ? <ins className="diff" key={partIndex}>{part.text}</ins> : part.text
                      ))}
                    </bdi>
                  </div>
                ))}
              </dd>
            </>
          )}
          <dt>Declared verification method</dt>
          <dd>{verificationMethods.join(", ") || <span className="muted">None</span>}</dd>
          {review !== null && review.suggestedVerificationMethods.length > 0 && (
            <>
              <dt>Suggested verification method</dt>
              <dd>{review.suggestedVerificationMethods.join(", ")}</dd>
            </>
          )}
          {review !== null && review.methodRationale !== null && (
            <>
              <dt>Method rationale</dt>
              <dd className="data">{review.methodRationale}</dd>
            </>
          )}
        </dl>
      </td>
    </tr>
  );
}
