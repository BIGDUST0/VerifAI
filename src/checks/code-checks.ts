import type { UploadedRequirement } from "../template/validate";

export type CodeCheckOutcome = "PASS" | "FAIL";
export type CodeCheckResults = {
  C1: CodeCheckOutcome;
  C2: CodeCheckOutcome;
  C3: CodeCheckOutcome;
  forbiddenTerms: string[];
};

const terms = [
  "and/or", "etc.", "goal", "shall be included but not limited to", "relevant",
  "necessary", "appropriate", "as far as possible", "optimize", "minimize",
  "maximize", "typical", "rapid", "user-friendly", "easy", "sufficient",
  "enough", "suitable", "satisfactory", "adequate", "quick", "first rate",
  "best possible", "great", "small", "large", "state of the art",
];

const wordCharacter = "[\\p{L}\\p{N}_]";
const endsWithWordCharacter = new RegExp(wordCharacter + "$", "u");

function wholeWordPattern(term: string): RegExp {
  const literal = term.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
  const start = "(?<!" + wordCharacter + ")";
  const end = endsWithWordCharacter.test(term) ? "(?!" + wordCharacter + ")" : "";
  return new RegExp(start + literal + end, "iu");
}

const shallPattern = wholeWordPattern("shall");
const termPatterns = terms.map((term) => ({ term, pattern: wholeWordPattern(term) }));

export function runCodeChecks(
  requirement: Pick<UploadedRequirement, "text" | "verificationMethods">,
): CodeCheckResults {
  const { text, verificationMethods } = requirement;
  const forbiddenTerms = termPatterns
    .flatMap(({ term, pattern }) => {
      const match = pattern.exec(text);
      return match ? [{ term, index: match.index }] : [];
    })
    .sort((first, second) => first.index - second.index)
    .map(({ term }) => term);

  return {
    C1: shallPattern.test(text) ? "PASS" : "FAIL",
    C2: forbiddenTerms.length > 0 ? "FAIL" : "PASS",
    C3: verificationMethods.length > 0 ? "PASS" : "FAIL",
    forbiddenTerms,
  };
}
