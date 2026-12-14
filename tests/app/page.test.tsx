// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "../../src/app/page";

function renderPage(key: string, fake: string) {
  vi.stubEnv("ANTHROPIC_API_KEY", key);
  vi.stubEnv("REVIEWER_FAKE_AI", fake);
  render(<Home />);
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ state: "none" })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("page", () => {
  it("shows four sections in order", () => {
    renderPage("sk-ant-test", "0");
    expect(screen.getAllByRole("region").map((region) => region.querySelector("h2")?.textContent)).toEqual([
      "1. Template", "2. Convert your file", "3. Upload and review", "4. Results",
    ]);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toEqual("Requirements Reviewer");
  });

  it("shows the template section", () => {
    renderPage("sk-ant-test", "0");
    const section = screen.getByRole("region", { name: "1. Template" });
    expect(section.querySelector("p")?.textContent).toEqual(
      "An empty workbook with the columns ID, Requirement, Verification Method and Traceability. Write one requirement per row.",
    );
    expect(within(section).getByRole("link", { name: "Download template" }).getAttribute("href")).toEqual("/template");
  });

  it("shows the missing key notice without a key", () => {
    renderPage(" ", "0");
    const section3 = screen.getByRole("region", { name: "3. Upload and review" });
    const notices = section3.querySelectorAll(".notice");
    expect(notices).toHaveLength(1);
    const [notice] = notices;
    expect(notice.classList.contains("notice")).toBe(true);
    expect(notice.classList.contains("notice--warning")).toBe(true);
    expect(section3.querySelector("h2")?.nextElementSibling).toBe(notice);
    expect(Array.from(notice.querySelectorAll("p"), (p) => p.textContent)).toEqual([
      "The API key is missing: reviews cannot start.",
      "You can still upload a file to check it for errors. To enable reviews, create a file named .env.local in the application folder (the folder that holds package.json) with this line:",
      "ANTHROPIC_API_KEY=<your key>",
      "Then stop the application (Ctrl+C in its terminal) and start it again with npm start (npm.cmd start in PowerShell).",
    ]);
    expect(notice.querySelectorAll("code")).toHaveLength(5);
  });

  it("shows no key notice with a key", () => {
    renderPage("sk-ant-test", "0");
    expect(document.querySelectorAll(".notice")).toHaveLength(0);
    expect(document.body.textContent).not.toContain("sk-ant-test");
  });

  it("shows no key notice with the simulated AI", () => {
    renderPage(" ", "1");
    expect(document.querySelectorAll(".notice")).toHaveLength(0);
  });

  it("shows the memory notice", () => {
    renderPage("sk-ant-test", "0");
    const section3 = screen.getByRole("region", { name: "3. Upload and review" });
    const notes = section3.querySelectorAll("p.note");
    expect(notes).toHaveLength(1);
    const [note] = notes;
    expect(note.textContent).toEqual(
      "Before you start a review, close data/verdict-memory.json if another program has it open. While it is open, the verdicts of the review cannot be saved, and the next review sends those requirements to the AI again.",
    );
    const code = note.querySelectorAll("code");
    expect(code).toHaveLength(1);
    expect(code[0].textContent).toEqual("data/verdict-memory.json");
  });
});
