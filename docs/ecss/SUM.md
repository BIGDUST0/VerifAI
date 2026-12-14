# Software User Manual (SUM)

| | |
|---|---|
| Document | SUM |
| DRD | ECSS-E-ST-40C Rev.1 (30 April 2025), Annex H |
| Product | Requirements review application |
| Issue / Revision | 3 / 0 |
| Date | 2026-12-14 |
| Baseline | T-024 |
| Owner | Codex |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: what the user can see and do at T-007 |
| 2 / 0 | 2026-11-29 | T-015 | Documentation batch 2: the template gains the `Traceability` column |
| 3 / 0 | 2026-12-14 | T-024 | Documentation batch 3: the page in four sections, the upload and review of a file, the API key and the verdict memory |

## How This Document Is Maintained

- Updated by Codex through a dedicated task in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last development task the update covers.
- It describes only what the user can see and do at the Baseline.
- This manual is a constituent of the DDF (`docs/ecss/DDF.md`).
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This manual explains how to install, start and use the Requirements Reviewer application at Baseline T-024. It covers local access, downloading and uploading the requirements template, reviewing a file and following its progress.

## 2 Applicable and Reference Documents

| Document | Role |
|----------|------|
| ECSS-E-ST-40C Rev.1 (30 April 2025), Annex H | Defines the structure of this manual. |
| [Technical Requirements Specification](TS.md) (`docs/ecss/TS.md`) | Describes the user need and product requirements. |
| [Design Definition File](DDF.md) (`docs/ecss/DDF.md`) | Describes the application at Baseline T-024. |

## 3 Terms, Definitions and Abbreviated Terms

| Term | Meaning |
|------|---------|
| Template | The Excel workbook that supplies the standard layout for requirements. |
| Requirement | A statement of what a product or system must do or satisfy. |
| Verification method | The means of checking whether a requirement is met. |
| Traceability | The IDs of the customer requirements that the requirement derives from. |
| Baseline | The approved development task that marks the version covered by this manual. |
| API key | The key of your Anthropic account. The application uses it to send requirements to the Anthropic API for review. |
| Review | The check of every requirement of a valid uploaded file, made by the application with the Anthropic API. |
| Verdict memory | The file `data/verdict-memory.json`, where the application saves the review result of each requirement and reuses it, without sending the requirement to the Anthropic API again, while the requirement text and its verification method do not change. |

## 4 Conventions

Commands, addresses, file names, worksheet names and cell references appear in monospace. Text shown on the page or in the terminal is written as it appears on screen. `Ctrl+C` means holding Ctrl and pressing C in the active terminal.

## 5 Purpose of the Software

Requirements Reviewer helps engineers check whether technical requirements written in English are clear and verifiable, using ECSS guidance on writing and verifying requirements. The application provides the standard workbook for recording those requirements, checks uploaded workbooks for errors and runs a review when a valid workbook and an API key are available.

The results of a review are not shown at this Baseline: the page shows only that the review has ended.

## 6 External View of the Software

The page displays the heading **Requirements Reviewer** above four sections.

1. **1. Template** shows the text “An empty workbook with the columns ID, Requirement, Verification Method and Traceability. Write one requirement per row.” Select **Download template** to download `requirements-template-v1.xlsx`.
2. **2. Convert your file** has no content at this Baseline.
3. **3. Upload and review** shows the missing-key warning and setup instructions when the API key is missing. The file picker follows, then the note about the verdict memory, the upload response and the review progress.
4. **4. Results** displays a note about the state of the review. The note is the only content below the heading.

| Worksheet | Cells and values |
|-----------|------------------|
| `Requirements` | `A1` contains `ID`, `B1` contains `Requirement`, `C1` contains `Verification Method` and `D1` contains `Traceability`. These are the only populated cells on the sheet. The optional `Traceability` column records the IDs of the customer requirements that the requirement derives from. |
| `_meta` | `A1` contains `template_version` and `B1` contains the number `1`. |

The workbook has no example rows or added formatting.

## 7 Operations Environment

### 7.1 General

Run the application on a Windows 11 computer and use a desktop browser on that same computer.

### 7.2 Hardware configuration

A general-purpose computer running Windows 11 provides the hardware environment.

The configuration of FPGAs: Not applicable, the product runs on general-purpose computers.

### 7.3 Software configuration

Use Node.js 24, npm 11 and a current desktop browser.

### 7.4 Operational constraints

The application uses port 3000 only. The port must be free when starting the application. Access is local to the computer running the application.

## 8 Operations Basics

From the repository root, start the application with `npm.cmd start` in PowerShell or `npm start` in cmd or Git Bash. Wait for the build to finish, then open `http://127.0.0.1:3000` or `http://localhost:3000` in your browser. Select **Download template** to save the workbook. Fill it in, choose it with the file picker, and select **Review file**. With an API key configured as described in section 9.2, a valid file starts a review. When finished, press `Ctrl+C` in the terminal where the application is running.

## 9 Operations Manual

### 9.1 General

Use the terminal to install, start and stop the application. Use the browser on the same computer to download or upload a workbook and follow a review. The whole application runs one review at a time, even with multiple tabs or windows open.

### 9.2 Set-up and initialisation

Open a terminal at the repository root. In PowerShell, run `npm.cmd install`. In cmd or Git Bash, run `npm install`.

Use `npm.cmd` in PowerShell because its default execution policy blocks the PowerShell script invoked by `npm`.

To enable reviews, create `.env.local` in the application folder (the folder that holds `package.json`). Add the line `ANTHROPIC_API_KEY=<your key>`, replacing `<your key>` with the key from your Anthropic account. If the application is running, stop it with `Ctrl+C` in its terminal and start it again with `npm start` (`npm.cmd start` in PowerShell). A key added while the application is running takes effect after the restart.

You can still upload a file to check it for errors without a key. A review needs access to `api.anthropic.com`. The API requests are billed to the Anthropic account that owns the key.

### 9.3 Getting started

After installing, run `npm.cmd start` in PowerShell or `npm start` in cmd or Git Bash from the repository root. Each start builds the application before serving the page. Wait for startup to finish before opening the page.

### 9.4 Access

On the computer running the application, open `http://127.0.0.1:3000` or `http://localhost:3000`. The page heading is **Requirements Reviewer**.

### 9.5 Normal operations

Select **Download template**. Save `requirements-template-v1.xlsx` using your browser and open it in a spreadsheet application that supports `.xlsx` files.

Write one requirement per row below the headers, then save the workbook as an `.xlsx` file. Choose the file with the picker labelled **File in the template format (.xlsx)** and select **Review file**. A file with errors shows their count and a table with the columns **Code**, **Row**, **Column** and **Message**. If the file is valid, the page starts the review when a key is available or shows the missing-key notice. If a review is already running, the page shows its warning and that review's progress.

The application creates `data/verdict-memory.json` in the application folder when it saves verdicts. The review continues if another program prevents the application from saving them. The page displays this note before the upload response.

> Before you start a review, close `data/verdict-memory.json` if another program has it open. While it is open, the verdicts of the review cannot be saved, and the next review sends those requirements to the AI again.

### 9.6 Normal termination

Switch to the terminal where the application is running and press `Ctrl+C` to stop it.

Stopping the application loses a running review and the state of the last review. The verdicts already saved in the verdict memory stay on disk.

### 9.7 Error conditions

- `EADDRINUSE` in the terminal means another program is using port 3000 and the application could not start. Free the port and run the start command again.
- A page showing only `Forbidden` (HTTP 403) means the request reached the application with an address other than `127.0.0.1:3000` or `localhost:3000`. Open one of the two URLs in section 9.4.
- For messages about an upload or review, see section 10.5.

### 9.8 Recover runs

- Reloading the page while a review runs shows its progress again; the review continues.
- If the application stops during a review, the review is lost. Start the application again and upload the same file: the verdicts already saved in the verdict memory are reused, not paid for again.
- If a review stops because of an internal error, upload the same file again: the verdicts already saved in the verdict memory are reused.

### 9.9 Secure installation and operation

Install and run the application on the computer where you intend to use it. The application listens only on that computer's loopback address and accepts requests addressed to `127.0.0.1:3000` or `localhost:3000`. A network name or IP address is refused with HTTP 403 if the request reaches the local server with that address. The application cannot be reached from other computers.

During a review, the application sends the ID, the text and the verification method of each requirement not found in the verdict memory, with the results of its own checks of that text, to the Anthropic API at `api.anthropic.com`, using your API key. The `Traceability` column is never sent.

The page never shows the API key.

## 10 Reference Manual

### 10.1 Introduction

This reference lists what you see in the browser, the terminal commands and the messages you may encounter.

### 10.2 Help method

Not applicable: the application has no help function.

### 10.3 Screen definitions and operations

The page displays the heading **Requirements Reviewer**.

- **1. Template** contains the **Download template** link for `requirements-template-v1.xlsx`.
- **2. Convert your file** displays its heading.
- **3. Upload and review** contains the **File in the template format (.xlsx)** picker and the **Review file** button. The button reads **Uploading…** during the upload.
- **4. Results** displays one of the following notes once the page knows the state of the review.

  - `No results yet. Upload a file in section 3.`
  - `The results appear here when the review ends.`
  - `Results of the last review since the application started.`
  - `The last review had no requirements.`
  - `No results: the last review stopped (see section 3).`

The picker and button are disabled while the page checks the state of the review, while a file uploads and while a review runs. The button also requires a selected file. After an upload finishes, the picker clears the selection.

During a review the page shows `Reviewing: <processed> of <total> requirements processed.` and a progress bar when the file contains requirements. The page updates the progress every second. Requirements found in the verdict memory count as processed at once. At the end, the page shows `Last review complete: <n> requirements. The results are in section 4.` or `Last review complete: 1 requirement. The results are in section 4.` Section 4 displays only its note.

### 10.4 Commands and operations

Run installation and startup commands from the repository root.

| Operation | PowerShell | cmd or Git Bash |
|-----------|------------|-----------------|
| Install dependencies | `npm.cmd install` | `npm install` |
| Build and start the application | `npm.cmd start` | `npm start` |
| Stop the running application | `Ctrl+C` in its terminal | `Ctrl+C` in its terminal |

### 10.5 Error messages

| Message | Where it appears | Meaning |
|---------|------------------|---------|
| `EADDRINUSE` | Terminal | Startup failed because port 3000 is in use. |
| `Forbidden` | Browser | The application rejected the address in the request and returned HTTP 403. |
| `The API key is missing: reviews cannot start.` | Section 3, above the picker | The file can be checked for errors. Set the key as described in section 9.2 to enable review. |
| `1 error found. Fix it in the file and upload it again.` or `<n> errors found. Fix them in the file and upload it again.` | Section 3, upload response | Fix the errors listed in the table and upload the file again. |
| `Only the first 500 are listed.` | Section 3, above the error table | The file has more than 500 errors. |
| `The file is valid: 1 requirement. The review cannot start because the API key is missing (see the notice above).` or `The file is valid: <n> requirements. The review cannot start because the API key is missing (see the notice above).` | Section 3, upload response | The workbook passed validation. A review requires a key. |
| `A review is already running, started from another tab or window. Its progress is shown below.` | Section 3, upload response | Follow the review already in progress. |
| `The request was refused. Reload the page and try again.` | Section 3, upload response | Reload the page before trying the upload again. |
| `The application did not respond. Check that it is still running, then try again.` | Section 3, response area | The page could not obtain the upload response or check the state of the review. |
| `An internal error occurred. Try again; if it happens again, restart the application.` | Section 3, upload response | The upload produced an unexpected response. |
| `The application is not responding. Retrying…` | Section 3, review progress | The page is retrying its progress check. |
| `The review stopped because of an internal error. Upload the file again to restart it: the verdicts already saved in the verdict memory are reused, not paid for again.` | Section 3, review progress | Follow the recovery steps in section 9.8. |
| `The review in progress was lost because the application stopped. Upload the file again: the verdicts already saved are not paid for again.` | Section 3, review progress | Follow the recovery steps in section 9.8. |

For a rejected file, the table lists these validation messages.

| Code | Message |
|------|---------|
| V01 | `The file is not a readable Excel workbook (.xlsx). Save it from Excel as .xlsx and upload it again.` |
| V02 | `The file is larger than 5 MB.` |
| V03 | `The file has no sheet named Requirements. Use the template (section 1), or convert your own file (section 2).` |
| V04 | `The header must be "<column>".` |
| V05 | `The file is not in the format of template version 1. Download the template (section 1) and copy your requirements into it.` |
| V06 | `The ID is empty.` |
| V07 | `The ID "<id>" is the same as the ID "<duplicateOfId>" in row <duplicateOfRow>. IDs are compared ignoring letter case, hyphens (-) and full stops (.).` |
| V08 | `The requirement text is empty.` |
| V09 | `The requirement text is longer than 2000 characters.` |
| V10 | `The verification method is not valid. Write one or more of T, A, R, I separated by commas. Also accepted: Test, Analysis, RoD, Review of Design, Review of Document, Review of Doc, Inspection.` |
| V11 | `The file has more than 500 requirements. Split it into files of at most 500 requirements.` |
| V12 | `Columns A to D hold more than 10,000,000 characters below row 1. Remove the content that is not a requirement and upload the file again.` |

## 11 Tutorial

### 11.1 Introduction

This tutorial walks through a first session, from installing the application to reviewing one requirement.

### 11.2 Getting started

1. Open a terminal at the repository root.
2. Install the dependencies with `npm.cmd install` in PowerShell or `npm install` in cmd or Git Bash.
3. Set your Anthropic API key as described in section 9.2.
4. Start the application with `npm.cmd start` in PowerShell or `npm start` in cmd or Git Bash.
5. When startup finishes, open `http://127.0.0.1:3000` or `http://localhost:3000` on the same computer.

### 11.3 Using the software on a typical task

1. On the **Requirements Reviewer** page, select **Download template**.
2. Open `requirements-template-v1.xlsx` in a spreadsheet application. On the `Requirements` sheet, check that `A1`, `B1`, `C1` and `D1` show `ID`, `Requirement`, `Verification Method` and `Traceability`, respectively. On the `_meta` sheet, `A1` shows `template_version` and `B1` holds the number `1`.
3. On the `Requirements` sheet, write one requirement in row 2. Enter `REQ-1` in `A2`, `The system shall start within 5 s of power-on.` in `B2` and `T` in `C2`. Leave `D2` blank and save the workbook.
4. In **3. Upload and review**, choose the saved workbook with **File in the template format (.xlsx)**, then select **Review file**.
5. Wait for `Last review complete: 1 requirement. The results are in section 4.` The **4. Results** section displays a note.
6. Return to the terminal and press `Ctrl+C` to stop the application.

## 12 Analytical Index

Not applicable while this manual is shorter than 40 pages (ECSS-E-ST-40C Rev.1, H.2.1 <12>).
