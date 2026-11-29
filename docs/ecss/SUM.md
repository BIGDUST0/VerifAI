# Software User Manual (SUM)

| | |
|---|---|
| Document | SUM |
| DRD | ECSS-E-ST-40C Rev.1 (30 April 2025), Annex H |
| Product | Requirements review application |
| Issue / Revision | 2 / 0 |
| Date | 2026-11-29 |
| Baseline | T-015 |
| Owner | Codex |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: what the user can see and do at T-007 |
| 2 / 0 | 2026-11-29 | T-015 | Documentation batch 2: the template gains the `Traceability` column |

## How This Document Is Maintained

- Updated by Codex through a dedicated task in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last development task the update covers.
- It describes only what the user can see and do at the Baseline.
- This manual is a constituent of the DDF (`docs/ecss/DDF.md`).
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This manual explains how to install, start and use the Requirements Reviewer application at Baseline T-015. It covers local access and downloading the requirements template.

## 2 Applicable and Reference Documents

| Document | Role |
|----------|------|
| ECSS-E-ST-40C Rev.1 (30 April 2025), Annex H | Defines the structure of this manual. |
| [Technical Requirements Specification](TS.md) (`docs/ecss/TS.md`) | Describes the user need and product requirements. |
| [Design Definition File](DDF.md) (`docs/ecss/DDF.md`) | Describes the application at Baseline T-015. |

## 3 Terms, Definitions and Abbreviated Terms

| Term | Meaning |
|------|---------|
| Template | The Excel workbook that supplies the standard layout for requirements. |
| Requirement | A statement of what a product or system must do or satisfy. |
| Verification method | The means of checking whether a requirement is met. |
| Traceability | The IDs of the customer requirements that the requirement derives from. |
| Baseline | The approved development task that marks the version covered by this manual. |

## 4 Conventions

Commands, addresses, file names, worksheet names and cell references appear in monospace. Text shown on the page or in the terminal is written as it appears on screen. `Ctrl+C` means holding Ctrl and pressing C in the active terminal.

## 5 Purpose of the Software

Requirements Reviewer is intended to help engineers check whether technical requirements written in English are clear and verifiable, using ECSS guidance on writing and verifying requirements. At T-015, the application provides the standard workbook for recording those requirements.

Uploading a requirements file and reviewing it are not available at this Baseline.

## 6 External View of the Software

The page displays the heading **Requirements Reviewer** and the link **Download template**. Selecting the link downloads `requirements-template-v1.xlsx`.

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

From the repository root, start the application with `npm.cmd start` in PowerShell or `npm start` in cmd or Git Bash. Wait for the build to finish, then open `http://127.0.0.1:3000` or `http://localhost:3000` in your browser. Select **Download template** to save the workbook. When finished, press `Ctrl+C` in the terminal where the application is running.

## 9 Operations Manual

### 9.1 General

Use the terminal to install, start and stop the application. Use the browser on the same computer to download the workbook.

### 9.2 Set-up and initialisation

Open a terminal at the repository root. In PowerShell, run `npm.cmd install`. In cmd or Git Bash, run `npm install`.

Use `npm.cmd` in PowerShell because its default execution policy blocks the PowerShell script invoked by `npm`.

### 9.3 Getting started

After installing, run `npm.cmd start` in PowerShell or `npm start` in cmd or Git Bash from the repository root. Each start builds the application before serving the page. Wait for startup to finish before opening the page.

### 9.4 Access

On the computer running the application, open `http://127.0.0.1:3000` or `http://localhost:3000`. The page heading is **Requirements Reviewer**.

### 9.5 Normal operations

Select **Download template**. Save `requirements-template-v1.xlsx` using your browser and open it in a spreadsheet application that supports `.xlsx` files.

### 9.6 Normal termination

Switch to the terminal where the application is running and press `Ctrl+C` to stop it.

### 9.7 Error conditions

- `EADDRINUSE` in the terminal means another program is using port 3000 and the application could not start. Free the port and run the start command again.
- A page showing only `Forbidden` (HTTP 403) means the request reached the application with an address other than `127.0.0.1:3000` or `localhost:3000`. Open one of the two URLs in section 9.4.

### 9.8 Recover runs

Not applicable: at this Baseline the application runs no operation that can be interrupted and resumed.

### 9.9 Secure installation and operation

Install and run the application on the computer where you intend to use it. The application listens only on that computer's loopback address and accepts requests addressed to `127.0.0.1:3000` or `localhost:3000`. A network name or IP address is refused with HTTP 403 if the request reaches the local server with that address. The application cannot be reached from other computers.

## 10 Reference Manual

### 10.1 Introduction

This reference lists what you see in the browser, the terminal commands and the messages you may encounter.

### 10.2 Help method

Not applicable: the application has no help function.

### 10.3 Screen definitions and operations

The page contains the **Requirements Reviewer** heading and one link, **Download template**. The link downloads `requirements-template-v1.xlsx`.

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

## 11 Tutorial

### 11.1 Introduction

This tutorial walks through a first session, from installing the application to opening a downloaded template.

### 11.2 Getting started

1. Open a terminal at the repository root.
2. Install the dependencies with `npm.cmd install` in PowerShell or `npm install` in cmd or Git Bash.
3. Start the application with `npm.cmd start` in PowerShell or `npm start` in cmd or Git Bash.
4. When startup finishes, open `http://127.0.0.1:3000` or `http://localhost:3000` on the same computer.

### 11.3 Using the software on a typical task

1. On the **Requirements Reviewer** page, select **Download template**.
2. Open `requirements-template-v1.xlsx` in a spreadsheet application. On the `Requirements` sheet, check that `A1`, `B1`, `C1` and `D1` show `ID`, `Requirement`, `Verification Method` and `Traceability`, respectively. On the `_meta` sheet, `A1` shows `template_version` and `B1` holds the number `1`.
3. Return to the terminal and press `Ctrl+C` to stop the application.

## 12 Analytical Index

Not applicable while this manual is shorter than 40 pages (ECSS-E-ST-40C Rev.1, H.2.1 <12>).
