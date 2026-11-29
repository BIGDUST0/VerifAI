const { createHash } = require("node:crypto");
const k = (parts) => createHash("sha256").update(JSON.stringify(parts)).digest("hex");
const text = "The system shall start within 5 s of power-on.";
console.log("base", k([text, ["T"], 1, "claude-opus-5-5", 1]));
console.log("AT  ", k([text, ["A", "T"], 1, "claude-opus-5-5", 1]));
console.log("json", JSON.stringify([text, ["T"], 1, "claude-opus-5-5", 1]));
console.log("sort", JSON.stringify(["T","R","I","A"].sort()));
