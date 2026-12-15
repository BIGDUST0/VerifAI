"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RequirementResult } from "../review/job";
import { TEMPLATE_COLUMNS, TEMPLATE_VERSION } from "../template/definition";
import type { ValidationError } from "../template/validate";
import { getFailedChecks, ResultDetails } from "./result-details";

type RunningReview = { state: "running"; processed: number; total: number };
type FinishedReview = { state: "done"; total: number; results: RequirementResult[] };

type ReviewAnswer =
  | { state: "none" | "failed" }
  | RunningReview
  | FinishedReview;

type ReviewView =
  | { state: "loading" | "unavailable" | "none" | "failed" | "lost" }
  | (RunningReview & { retrying: boolean })
  | FinishedReview;

type UploadNotice =
  | { kind: "warning" | "error"; text: string }
  | { kind: "invalid"; errors: ValidationError[]; errorCount: number };

type UploadAnswer = UploadNotice | { kind: "started"; total: number } | { kind: "conflict" };

const statusColors = {
  GREEN: "green",
  YELLOW: "yellow",
  RED: "red",
  "NOT EVALUATED": "grey",
};

const noResponse = {
  kind: "error",
  text: "The application did not respond. Check that it is still running, then try again.",
} as const;

const internalError = {
  kind: "error",
  text: "An internal error occurred. Try again; if it happens again, restart the application.",
} as const;

async function sendReview(file: File): Promise<UploadAnswer> {
  let response: Response;
  try {
    response = await fetch("/reviews", { method: "POST", body: file });
  } catch {
    return noResponse;
  }

  try {
    switch (response.status) {
      case 202: {
        const { total } = await response.json() as { total: number };
        return { kind: "started", total };
      }
      case 422: {
        const { errors, errorCount } = await response.json() as { errors: ValidationError[]; errorCount: number };
        return { kind: "invalid", errors, errorCount };
      }
      case 503: {
        const { total } = await response.json() as { total: number };
        const requirements = total === 1 ? "requirement" : "requirements";
        return {
          kind: "warning",
          text: `The file is valid: ${total} ${requirements}. The review cannot start because the API key is missing (see the notice above).`,
        };
      }
      case 409:
        return { kind: "conflict" };
      case 403:
        return { kind: "error", text: "The request was refused. Reload the page and try again." };
    }
  } catch {
    // Unreadable JSON uses the same notice as an unexpected status.
  }
  return internalError;
}

function validationMessage(error: ValidationError) {
  switch (error.code) {
    case "V01":
      return "The file is not a readable Excel workbook (.xlsx). Save it from Excel as .xlsx and upload it again.";
    case "V02":
      return "The file is larger than 5 MB.";
    case "V03":
      return "The file has no sheet named Requirements. Use the template (section 1), or convert your own file (section 2).";
    case "V04":
      return `The header must be "${error.column}".`;
    case "V05":
      return `The file is not in the format of template version ${TEMPLATE_VERSION}. Download the template (section 1) and copy your requirements into it.`;
    case "V06":
      return "The ID is empty.";
    case "V07":
      return (
        <>
          The ID &quot;<bdi className="data">{error.id}</bdi>&quot; is the same as the ID{" "}
          &quot;<bdi className="data">{error.duplicateOfId}</bdi>&quot; in row {error.duplicateOfRow}.
          {" "}IDs are compared ignoring letter case, hyphens (-) and full stops (.).
        </>
      );
    case "V08":
      return "The requirement text is empty.";
    case "V09":
      return "The requirement text is longer than 2000 characters.";
    case "V10":
      return "The verification method is not valid. Write one or more of T, A, R, I separated by commas. Also accepted: Test, Analysis, RoD, Review of Design, Review of Document, Review of Doc, Inspection.";
    case "V11":
      return "The file has more than 500 requirements. Split it into files of at most 500 requirements.";
    case "V12":
      return "Columns A to D hold more than 10,000,000 characters below row 1. Remove the content that is not a requirement and upload the file again.";
  }
}

function Notice({ kind, children, focusable = false }: {
  kind: "error" | "warning" | "success";
  children: string;
  focusable?: boolean;
}) {
  return <div className={`notice notice--${kind}`}><p tabIndex={focusable ? -1 : undefined}>{children}</p></div>;
}

export function ReviewSections({ missingKey }: { missingKey: boolean }) {
  const [review, setReview] = useState<ReviewView>({ state: "loading" });
  const [openRows, setOpenRows] = useState(() => new Set<number>());
  const [outcome, setOutcome] = useState<UploadNotice | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [inputVersion, setInputVersion] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [checking, setChecking] = useState(true);
  const requests = useRef<{ refresh: () => void; start: (total: number) => void } | null>(null);
  const outcomeRegion = useRef<HTMLDivElement>(null);
  const progressText = useRef<HTMLParagraphElement>(null);
  const completedUpload = useRef<"progress" | "outcome" | "conflict" | null>(null);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let shown: ReviewView = { state: "loading" };

    function showReview() {
      setReview(shown);
      if (shown.state === "running") {
        timer = setTimeout(requestReview, 1000);
      }
    }

    async function requestReview() {
      if (!active) return;
      let answer: ReviewAnswer | null = null;
      try {
        const response = await fetch("/reviews", { cache: "no-store" });
        if (response.status === 200) {
          answer = await response.json() as ReviewAnswer | null;
        }
      } catch {
        answer = null;
      }

      if (!active) return;

      switch (answer?.state) {
        case "running":
          shown = { ...answer, retrying: false };
          break;
        case "done":
          shown = { state: "done", total: answer.total, results: answer.results };
          setOpenRows(new Set());
          break;
        case "none":
          shown = { state: shown.state === "running" ? "lost" : "none" };
          break;
        case "failed":
          shown = { state: "failed" };
          break;
        default:
          if (shown.state === "running") {
            shown = { ...shown, retrying: true };
          } else {
            shown = { state: "unavailable" };
            setOutcome(noResponse);
          }
      }

      showReview();
      setChecking(false);
    }

    requests.current = {
      refresh: () => { void requestReview(); },
      start: (total) => {
        shown = { state: "running", processed: 0, total, retrying: false };
        showReview();
      },
    };
    void requestReview();
    return () => {
      active = false;
      requests.current = null;
      clearTimeout(timer);
    };
  }, []);

  useLayoutEffect(() => {
    const target = completedUpload.current;
    completedUpload.current = null;
    if (target === "progress") {
      progressText.current?.focus();
    } else if (target !== null) {
      outcomeRegion.current?.querySelector("p")?.focus();
      if (target === "conflict") requests.current?.refresh();
    }
  }, [inputVersion]);

  const pickerDisabled = checking || uploading || review.state === "running";

  async function upload() {
    const currentRequests = requests.current;
    if (pickerDisabled || file === null || currentRequests === null) return;

    setUploading(true);
    const answer = await sendReview(file);
    if (requests.current !== currentRequests) return;

    if (answer.kind === "started") {
      completedUpload.current = "progress";
      setOutcome(null);
      currentRequests.start(answer.total);
    } else if (answer.kind === "conflict") {
      completedUpload.current = "conflict";
      setChecking(true);
      setOutcome({
        kind: "warning",
        text: "A review is already running, started from another tab or window. Its progress is shown below.",
      });
    } else {
      completedUpload.current = "outcome";
      setOutcome(answer);
    }
    setFile(null);
    setUploading(false);
    setInputVersion((version) => version + 1);
  }

  let resultsNote: string | undefined;
  switch (review.state) {
    case "none":
    case "lost":
    case "unavailable":
      resultsNote = "No results yet. Upload a file in section 3.";
      break;
    case "running":
      resultsNote = "The results appear here when the review ends.";
      break;
    case "done":
      resultsNote = review.results.length > 0
        ? "Results of the last review since the application started."
        : "The last review had no requirements.";
      break;
    case "failed":
      resultsNote = "No results: the last review stopped (see section 3).";
      break;
  }

  return (
    <>
      <section aria-labelledby="s3">
        <h2 id="s3">3. Upload and review</h2>
        {missingKey && (
          <div className="notice notice--warning">
            <p>The API key is missing: reviews cannot start.</p>
            <p>
              You can still upload a file to check it for errors. To enable reviews, create a file named{" "}
              <code>.env.local</code> in the application folder (the folder that holds <code>package.json</code>) with this line:
            </p>
            <p><code>ANTHROPIC_API_KEY=&lt;your key&gt;</code></p>
            <p>
              Then stop the application (Ctrl+C in its terminal) and start it again with{" "}
              <code>npm start</code> (<code>npm.cmd start</code> in PowerShell).
            </p>
          </div>
        )}
        <div className="picker">
          <label htmlFor="review-file">File in the template format (.xlsx)</label>
          <input
            key={inputVersion}
            id="review-file"
            type="file"
            accept=".xlsx"
            disabled={pickerDisabled}
            onChange={(event) => setFile(event.currentTarget.files?.[0] ?? null)}
          />
          <button type="button" className="button button--primary" disabled={pickerDisabled || file === null} onClick={upload}>
            {uploading ? "Uploading…" : "Review file"}
          </button>
        </div>
        <p className="note">
          Before you start a review, close <code>data/verdict-memory.json</code> if another program has it open.
          While it is open, the verdicts of the review cannot be saved, and the next review sends those requirements to the AI again.
        </p>
        <div id="outcome" ref={outcomeRegion}>
          {outcome?.kind === "invalid" ? (
            <div className="notice notice--error">
              <p tabIndex={-1}>
                {outcome.errorCount === 1
                  ? "1 error found. Fix it in the file and upload it again."
                  : `${outcome.errorCount} errors found. Fix them in the file and upload it again.`}
              </p>
              {outcome.errorCount > 500 && <p>Only the first 500 are listed.</p>}
              <div className="table-region" role="region" aria-label="Errors table" tabIndex={0}>
                <table className="table">
                  <caption className="visually-hidden">Errors in the uploaded file</caption>
                  <thead>
                    <tr>
                      <th scope="col">Code</th>
                      <th scope="col">Row</th>
                      <th scope="col">Column</th>
                      <th scope="col">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {outcome.errors.map((error, index) => {
                      const column = TEMPLATE_COLUMNS.findIndex(({ header }) => header === error.column);
                      return (
                        <tr key={index}>
                          <td>{error.code}</td>
                          <td>{error.row}</td>
                          <td>{error.column && `${error.column} (${String.fromCharCode("A".charCodeAt(0) + column)})`}</td>
                          <td>{validationMessage(error)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : outcome && (
            <Notice focusable kind={outcome.kind}>{outcome.text}</Notice>
          )}
        </div>
        <div role="status" id="progress">
          {review.state === "running" && (
            <>
              <p ref={progressText} tabIndex={-1}>Reviewing: {review.processed} of {review.total} requirements processed.</p>
              {review.total > 0 && <progress max={review.total} value={review.processed} aria-label="Review progress" />}
              {review.retrying && <Notice kind="warning">The application is not responding. Retrying…</Notice>}
            </>
          )}
          {review.state === "done" && (
            <Notice kind="success">
              {`Last review complete: ${review.total} ${review.total === 1 ? "requirement" : "requirements"}. The results are in section 4.`}
            </Notice>
          )}
          {review.state === "failed" && (
            <Notice kind="error">
              The review stopped because of an internal error. Upload the file again to restart it: the verdicts already saved in the verdict memory are reused, not paid for again.
            </Notice>
          )}
          {review.state === "lost" && (
            <Notice kind="warning">
              The review in progress was lost because the application stopped. Upload the file again: the verdicts already saved are not paid for again.
            </Notice>
          )}
        </div>
      </section>
      <section aria-labelledby="s4">
        <h2 id="s4">4. Results</h2>
        {resultsNote && <p className="note">{resultsNote}</p>}
        {review.state === "done" && review.results.length > 0 && (
          <div className="table-region" role="region" aria-label="Results table" tabIndex={0}>
            <table className="table">
              <caption className="visually-hidden">
                Review results, one row per requirement. Use the Details button of a row to show its details.
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="col-details"><span className="visually-hidden">Details</span></th>
                  <th scope="col">ID</th>
                  <th scope="col" className="col-status">Status</th>
                  <th scope="col" className="col-score">Score (%)</th>
                  <th scope="col">Failed checks</th>
                  <th scope="col" className="col-source">Source</th>
                </tr>
              </thead>
              <tbody>
                {review.results.map((result) => {
                  const { row, id, status, score, source } = result;
                  const failedChecks = getFailedChecks(result);
                  const isOpen = openRows.has(row);

                  return (
                    <Fragment key={row}>
                      <tr className={isOpen ? "row--open" : undefined}>
                        <td className="col-details">
                          <button
                            type="button"
                            className="details-button"
                            aria-expanded={isOpen}
                            aria-controls={"details-" + row}
                            onClick={() => setOpenRows((current) => {
                              const next = new Set(current);
                              if (next.has(row)) next.delete(row);
                              else next.add(row);
                              return next;
                            })}
                          >
                            <span aria-hidden="true">{isOpen ? "▾" : "▸"}</span>
                            <span className="visually-hidden">Details</span>
                          </button>
                        </td>
                        <th scope="row"><span className="data result-id">{id}</span></th>
                        <td className="col-status"><span className={`badge badge--${statusColors[status]}`}>{status}</span></td>
                        <td className="col-score">{score}</td>
                        <td>{failedChecks.join(", ") || <span className="muted">None</span>}</td>
                        <td className="col-source">{source === "ai" ? "AI" : source}</td>
                      </tr>
                      {isOpen && <ResultDetails result={result} failedChecks={failedChecks} />}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
