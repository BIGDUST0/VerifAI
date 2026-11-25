// T-010 preparation: check, with zod 4.6.7 installed in ./zodcheck, the zod behaviours the task relies on,
// and that a zod schema of the prescribed shape type-checks as z.ZodType<ReviewResponse> under the project's tsconfig.
const path = require("path");
const zodDir = path.join(__dirname, "zodcheck", "node_modules", "zod");
const { z } = require(zodDir);

// Runtime behaviours
const judged = (r) => z.object({ result: r, finding: z.string().nullable() }).strict();
const pf = z.enum(["PASS", "FAIL"]);
const pfn = z.enum(["PASS", "FAIL", "N/A"]);
const entry = z.object({
  index: z.number().int(),
  A1: judged(pfn), A2: judged(pf), A3: judged(pf), A4: judged(pf), A5: judged(pf), A6: judged(pfn), A7: judged(pf), A8: judged(pfn),
  S1: z.object({ result: pf, corrections: z.array(z.object({ wrong: z.string(), correct: z.string() }).strict()) }).strict(),
  suggestedRequirements: z.array(z.string()),
  suggestedVerificationMethods: z.array(z.enum(["T", "A", "R", "I"])),
  methodRationale: z.string().nullable(),
}).strict();
const schema = z.object({ reviews: z.array(entry) }).strict();
const pass = { result: "PASS", finding: null };
const allPass = (index) => ({ index, A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
  S1: { result: "PASS", corrections: [] }, suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null });
const ok = (v) => schema.safeParse(v).success;
console.log("valid accepted:", ok({ reviews: [allPass(1), allPass(2)] }));
console.log("undefined field rejected:", !ok({ reviews: [{ ...allPass(1), methodRationale: undefined }] }));
console.log("index 1.5 rejected:", !ok({ reviews: [{ ...allPass(1), index: 1.5 }] }));
console.log("unknown key in entry rejected:", !ok({ reviews: [{ ...allPass(1), note: "x" }] }));
console.log("unknown key at top rejected:", !ok({ reviews: [], note: "x" }));
console.log("toJSONSchema works:", typeof z.toJSONSchema(schema) === "object");

// Type check of the annotation, in memory
const ts = require("typescript");
const repo = path.resolve(__dirname, "../../..");
const file = path.join(repo, "src/review/__zodcheck__.ts");
const source = `
import { z } from ${JSON.stringify(zodDir.replace(/\\/g, "/"))};
type VerificationMethod = "T" | "A" | "R" | "I";
type Judged<R extends string> = { result: R; finding: string | null };
export type ReviewEntry = {
  index: number;
  A1: Judged<"PASS" | "FAIL" | "N/A">; A2: Judged<"PASS" | "FAIL">; A3: Judged<"PASS" | "FAIL">;
  A4: Judged<"PASS" | "FAIL">; A5: Judged<"PASS" | "FAIL">; A6: Judged<"PASS" | "FAIL" | "N/A">;
  A7: Judged<"PASS" | "FAIL">; A8: Judged<"PASS" | "FAIL" | "N/A">;
  S1: { result: "PASS" | "FAIL"; corrections: { wrong: string; correct: string }[] };
  suggestedRequirements: string[];
  suggestedVerificationMethods: VerificationMethod[];
  methodRationale: string | null;
};
export type ReviewResponse = { reviews: ReviewEntry[] };
const judged = <R extends z.ZodType<string>>(r: R) => z.object({ result: r, finding: z.string().nullable() }).strict();
const pf = z.enum(["PASS", "FAIL"]);
const pfn = z.enum(["PASS", "FAIL", "N/A"]);
export const reviewResponseSchema: z.ZodType<ReviewResponse> = z.object({ reviews: z.array(z.object({
  index: z.number().int(),
  A1: judged(pfn), A2: judged(pf), A3: judged(pf), A4: judged(pf), A5: judged(pf), A6: judged(pfn), A7: judged(pf), A8: judged(pfn),
  S1: z.object({ result: pf, corrections: z.array(z.object({ wrong: z.string(), correct: z.string() }).strict()) }).strict(),
  suggestedRequirements: z.array(z.string()),
  suggestedVerificationMethods: z.array(z.enum(["T", "A", "R", "I"])),
  methodRationale: z.string().nullable(),
}).strict()) }).strict();
`;
const options = { strict: true, noEmit: true, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2017, skipLibCheck: true, esModuleInterop: true };
const host = ts.createCompilerHost(options);
const getSourceFile = host.getSourceFile;
host.getSourceFile = (name, lang) => (path.resolve(name) === file ? ts.createSourceFile(name, source, lang) : getSourceFile(name, lang));
const fileExists = host.fileExists;
host.fileExists = (name) => path.resolve(name) === file || fileExists(name);
const program = ts.createProgram([file], options, host);
const diags = ts.getPreEmitDiagnostics(program);
console.log("type check diagnostics:", diags.length);
for (const d of diags) console.log(ts.flattenDiagnosticMessageText(d.messageText, "\n"));
