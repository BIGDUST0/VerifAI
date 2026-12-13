// Facts the route task relies on. Run from the repository root: node tests/scripts/t020claude/facts.cjs
const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");
const path = require("path");

async function main() {
  // F1: an env value of a single space survives spawn with shell:true through npm.cmd-like cmd chain.
  const f1 = await new Promise((resolve) => {
    let out = "";
    const child = spawn("node", ["-e", "\"console.log(JSON.stringify([process.env.ANTHROPIC_API_KEY, process.env.REVIEWER_FAKE_AI]))\""], {
      shell: true, windowsHide: true, env: { ...process.env, ANTHROPIC_API_KEY: " ", REVIEWER_FAKE_AI: "0" },
    });
    child.stdout.on("data", (c) => { out += c; });
    child.on("close", () => resolve(out.trim()));
  });
  console.log("F1 env through shell:", f1);

  // F2: @next/env does not override an initial env value of " " with .env.local.
  const dir = path.join("tests", "tmp", "t020-env");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, ".env.local"), "ANTHROPIC_API_KEY=sk-from-file\nREVIEWER_FAKE_AI=1\n");
  const f2 = await new Promise((resolve) => {
    let out = "";
    const code = `const {loadEnvConfig}=require(${JSON.stringify(path.resolve("node_modules/@next/env"))});loadEnvConfig(${JSON.stringify(path.resolve(dir))}, false);console.log(JSON.stringify([process.env.ANTHROPIC_API_KEY, process.env.REVIEWER_FAKE_AI]))`;
    const child = spawn(process.execPath, ["-e", code], { env: { ...process.env, ANTHROPIC_API_KEY: " ", REVIEWER_FAKE_AI: "0" } });
    child.stdout.on("data", (c) => { out += c; });
    child.stderr.on("data", (c) => { out += c; });
    child.on("close", () => resolve(out.trim()));
  });
  fs.rmSync(dir, { recursive: true, force: true });
  if (fs.readdirSync(path.join("tests", "tmp")).length === 0) fs.rmdirSync(path.join("tests", "tmp"));
  console.log("F2 next env with .env.local present:", f2);

  // F3: fetch sends Origin as given; a Uint8Array body has Content-Length; a stream body is chunked.
  const seen = [];
  const server = http.createServer((req, res) => {
    let n = 0;
    req.on("data", (c) => { n += c.length; });
    req.on("end", () => {
      seen.push({ origin: req.headers.origin, cl: req.headers["content-length"], te: req.headers["transfer-encoding"], n });
      res.end("ok");
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/reviews`;
  await (await fetch(url, { method: "POST", headers: { Origin: "http://evil.example" }, body: new Uint8Array(6291456) })).text();
  let sent = 0;
  const stream = new ReadableStream({
    pull(c) { if (sent >= 6291456) { c.close(); return; } sent += 65536; c.enqueue(new Uint8Array(65536)); },
  });
  await (await fetch(url, { method: "POST", headers: { Origin: "http://localhost:3000" }, body: stream, duplex: "half" })).text();
  server.close();
  console.log("F3 fetch requests:", JSON.stringify(seen));
}
main();
