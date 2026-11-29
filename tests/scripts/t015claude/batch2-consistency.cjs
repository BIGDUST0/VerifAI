const fs = require("fs");
const r = (p) => fs.readFileSync(p, "utf8");
const djf = r("docs/ecss/DJF.md"), tr = r("docs/ecss/TR.md"), ddf = r("docs/ecss/DDF.md"), ts = r("docs/ecss/TS.md");
const log = djf.split("#### 8.2.4")[1].split("#### 8.2.5")[0];
const rows = log.split("\n").filter((l) => /^\| (FUN|IF|OPS|CFG|DES)-\d{3} \|/.test(l));
const st = (l) => l.split("|").slice(-2, -1)[0].trim();
const count = (s) => rows.filter((l) => st(l) === s).length;
console.log("status rows", rows.length, "Closed", count("Closed"), "Partial", count("Open (partial)"), "Open", count("Open"));
const tsV1 = [...ts.matchAll(/^\| ((FUN|IF|OPS|CFG|DES)-\d{3}) \|/gm)].map((m) => m[1]);
const logIds = rows.map((l) => l.split("|")[1].trim());
const v1 = tsV1.filter((i) => logIds.includes(i));
console.log("log ids in TS", v1.length, "log ids not in TS", logIds.filter((i) => !tsV1.includes(i)));
const ids = [...tr.matchAll(/^\| ((NC|PB)-\d+) \|/gm)].map((m) => m[1]);
console.log("TR ids", ids.join(" "), "dups", ids.length - new Set(ids).size);
for (const ref of new Set([...djf.matchAll(/TR (NC|PB)-\d+/g), ...ddf.matchAll(/PB-\d+/g)].map((m) => m[0].replace("TR ", ""))))
  if (!ids.includes(ref)) console.log("missing ref", ref);
console.log("headers", [djf, tr, ddf].map((t) => t.match(/\| Baseline \| (.*) \|/)[1]).join(" "));
