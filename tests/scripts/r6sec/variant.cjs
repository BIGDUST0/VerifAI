// Prototype only (not product code): build/variant.cjs = validate.cjs without the four string caches,
// and firstIds keyed by a SHA-256 digest of the ID key (collision-checked on hit).
const fs = require("fs");
let js = fs.readFileSync(__dirname + "/build/validate.cjs", "utf8");
js = js.replace("const trimText = cacheByText((text) => text.trim());", "const trimText = (text) => text.trim();")
  .replace('const idKey = cacheByText((id) => id.toLowerCase().replace(/[-.]/g, ""));', 'const idKey = (id) => id.toLowerCase().replace(/[-.]/g, "");')
  .replace("const codePointCount = cacheByText((text) => [...text].length);", "const codePointCount = (text) => [...text].length;")
  .replace("const verificationMethodsFor = cacheByText(parseMethods);", "const verificationMethodsFor = parseMethods;")
  .replace("const first = firstIds.get(key);", 'const digest = require("crypto").createHash("sha256").update(key).digest("base64"); const first = firstIds.get(digest);')
  .replace("firstIds.set(key, { row, id });", "firstIds.set(digest, { row, id });");
fs.writeFileSync(__dirname + "/build/variant.cjs", js);
console.log((js.match(/cacheByText\(/g) || []).length, "cacheByText calls left (definition only)");
