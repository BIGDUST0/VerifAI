// Checks the facts the T-019 fixtures rely on.
// Run from the repository root: node tests/scripts/t019claude/facts.cjs
const fs = require("fs");
const path = require("path");
const ts = require(path.resolve("node_modules/typescript"));
const ExcelJS = require(path.resolve("node_modules/exceljs"));

const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
for (const name of ["definition", "validate"]) {
  const src = fs.readFileSync(`src/template/${name}.ts`, "utf8");
  const out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText.replace(/require\("exceljs"\)/g, `require(${JSON.stringify(path.resolve("node_modules/exceljs"))})`);
  fs.writeFileSync(path.join(build, name + ".cjs"), out.replace(/require\("\.\/definition"\)/g, 'require("./definition.cjs")'));
}
const { validateUpload } = require(path.join(build, "validate.cjs"));

function standardFile() {
  const workbook = new ExcelJS.Workbook();
  const requirements = workbook.addWorksheet("Requirements");
  ["ID", "Requirement", "Verification Method", "Traceability"].forEach((h, i) => { requirements.getCell(1, i + 1).value = h; });
  const meta = workbook.addWorksheet("_meta");
  meta.getCell("A1").value = "template_version";
  meta.getCell("B1").value = 1;
  return { workbook, requirements };
}

(async () => {
  // Fact 1: 502 rows with an ID and no text.
  {
    const { workbook, requirements } = standardFile();
    for (let n = 1; n <= 502; n++) requirements.getCell(n + 1, 1).value = "REQ-" + n;
    const result = await validateUpload(await workbook.xlsx.writeBuffer());
    const codes = result.errors.map((e) => e.code);
    console.log("F1 ok:", result.ok, "count:", result.errors.length,
      "first:", JSON.stringify(result.errors[0]), "500th:", JSON.stringify(result.errors[499]),
      "501st:", JSON.stringify(result.errors[500]), "last:", JSON.stringify(result.errors.at(-1)),
      "V08 count:", codes.filter((c) => c === "V08").length);
  }
  // Fact 2: long duplicate IDs.
  {
    const { workbook, requirements } = standardFile();
    const rows = [
      ["A".repeat(150), "The system shall start."],
      ["a".repeat(150), "The system shall stop."],
      ["B".repeat(100), "The system shall log."],
      ["b".repeat(100), "The system shall wait."],
      ["\u{1F600}".repeat(150), "The system shall run."],
      ["\u{1F600}".repeat(150) + "-", "The system shall halt."],
    ];
    rows.forEach((values, r) => values.forEach((v, c) => { requirements.getCell(r + 2, c + 1).value = v; }));
    const result = await validateUpload(await workbook.xlsx.writeBuffer());
    console.log("F2 ok:", result.ok, "errors:", JSON.stringify(result.errors.map((e) => ({ ...e, id: e.id && e.id.length, duplicateOfId: e.duplicateOfId && e.duplicateOfId.length }))));
  }
  // Fact 3: a valid file with two requirements.
  {
    const { workbook, requirements } = standardFile();
    requirements.getCell("A2").value = "REQ-1"; requirements.getCell("B2").value = "The system shall start within 5 s of power-on."; requirements.getCell("C2").value = "T";
    requirements.getCell("A3").value = "REQ-2"; requirements.getCell("B3").value = "The system shall log every error."; requirements.getCell("C3").value = "I";
    const buffer = await workbook.xlsx.writeBuffer();
    console.log("F3", JSON.stringify(await validateUpload(buffer)), "bytes:", buffer.byteLength);
  }
  // Fact 4: a Request with a stream body in this Node version; how much of the stream a reader pulls.
  {
    let pulled = 0;
    const chunk = new Uint8Array(65536);
    const stream = new ReadableStream({
      pull(controller) {
        if (pulled >= 6 * 1048576) { controller.close(); return; }
        pulled += chunk.byteLength;
        controller.enqueue(chunk);
      },
    });
    const request = new Request("http://127.0.0.1:3000/reviews", { method: "POST", body: stream, duplex: "half", headers: { Origin: "http://localhost:3000" } });
    console.log("F4 node", process.version, "content-length:", request.headers.get("content-length"));
    const reader = request.body.getReader();
    let read = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      read += value.byteLength;
      if (read > 5242880) { await reader.cancel(); break; }
    }
    await new Promise((r) => setTimeout(r, 50));
    console.log("F4 read:", read, "pulled:", pulled);
  }
})();
