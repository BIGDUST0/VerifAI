// T-026 review: every backtick-quoted page text in SUM sections 6, 9.5, 10.3, 10.5, 11.3 must exist in the page code.
const fs = require("fs");
const code = fs.readFileSync("src/app/review-sections.tsx", "utf8") + fs.readFileSync("src/app/page.tsx", "utf8");
const flat = code.replace(/\{" "\}/g, " ").replace(/\s+/g, " ").replace(/&quot;/g, '"');
const sum = fs.readFileSync("docs/ecss/SUM.md", "utf8");
const quoted = [...sum.matchAll(/`([^`]{12,})`/g)].map((m) => m[1]).filter((s) => /^[A-Z0-9]/.test(s) && /[a-z]/.test(s) && !s.includes("/") || s.startsWith("No results"));
let bad = 0;
for (const s of new Set(quoted)) {
  const parts = s.split(/<[a-zA-Z]+>|"<[a-zA-Z]+>"/).map((p) => p.trim()).filter((p) => p.length > 3);
  const ok = parts.every((p) => flat.includes(p) || flat.includes(p.replace("template version 1", "template version ${TEMPLATE_VERSION}")));
  if (!ok) { bad++; console.log("NOT IN CODE: " + s); }
}
const quoted2 = [...sum.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
for (const s of quoted2) if (!flat.includes(s)) { bad++; console.log("NOT IN CODE: " + s); }
console.log("checked", new Set(quoted).size + quoted2.length, "bad", bad);
