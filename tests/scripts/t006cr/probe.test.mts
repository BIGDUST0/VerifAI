import { it } from "vitest";
import { runCodeChecks } from "../../../src/checks/code-checks.ts";
const cases: string[] = [
  "The system ſhall start.",           // long s
  "The system shall be quicK.",        // Kelvin sign
  "The system SHALL be EASY.",
  "x etc.y shall",                           // etc. followed by word char
  "etc.etc. shall",
  "AND/OR shall",
  "and /or shall",
  "and\/or shall",
  "user‐friendly shall",                 // unicode hyphen
  "user-friendly2 shall",
  "2easy shall",
  "éeasy shall",
  "easý shall",                         // combining mark after
  "first rate shall",
  "first​rate shall",                    // zero-width space (not \s)
  "first　rate shall",
  "first\u0085rate shall",                    // NEL
  "best possible and as far as possible shall",
  "shall be included but not limited to x",
  "small-scale shall",
  "great. small, large; shall",
  "etc. etc. etc.",
  "The value is etc. here.",
  "a.etc. shall",
  "_etc. shall",
  "shall x",
  "large small large",
];
it("probe", () => {
  for (const t of cases) console.log(JSON.stringify(t), JSON.stringify(runCodeChecks({ text: t, verificationMethods: [] })));
});
