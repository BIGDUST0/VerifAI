import { describe, expect, it } from "vitest";
import { diffWords } from "../../src/app/word-diff";

describe("diffWords", () => {
  it("marks consecutive new words as one part", () => {
    expect(diffWords(
      "The system shall be user-friendly.",
      "The system shall display every error message within 2 s.",
    )).toEqual([
      { text: "The system shall ", changed: false },
      { text: "display every error message within 2 s.", changed: true },
    ]);
  });

  it("marks nothing in an equal text", () => {
    expect(diffWords("The system shall stop.", "The system shall stop.")).toEqual([
      { text: "The system shall stop.", changed: false },
    ]);
  });

  it("marks a text with no common word", () => {
    expect(diffWords("Stop now", "The valve opens.")).toEqual([
      { text: "The valve opens.", changed: true },
    ]);
  });

  it("marks nothing when words are only removed", () => {
    expect(diffWords("The system shall quickly stop.", "The system shall stop.")).toEqual([
      { text: "The system shall stop.", changed: false },
    ]);
  });

  it("counts letter case and punctuation", () => {
    expect(diffWords("The system shall stop.", "the system shall stop")).toEqual([
      { text: "the", changed: true },
      { text: " system shall ", changed: false },
      { text: "stop", changed: true },
    ]);
  });

  it("keeps the white space of the suggested text", () => {
    expect(diffWords("a b c d", "  a\n\nx  y\tb \u00a0d ")).toEqual([
      { text: "  a\n\n", changed: false },
      { text: "x  y", changed: true },
      { text: "\tb \u00a0d ", changed: false },
    ]);
  });

  it("keeps the longest common sequence", () => {
    expect(diffWords("a b c", "c a b")).toEqual([
      { text: "c", changed: true },
      { text: " a b", changed: false },
    ]);
  });

  it("keeps the first words among equal alternatives", () => {
    expect(diffWords("a b", "b a")).toEqual([
      { text: "b ", changed: false },
      { text: "a", changed: true },
    ]);
  });
});
