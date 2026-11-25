// T-008 review: does Ctrl+C in the console that runs `npm.cmd start` stop the application?
// Starts `cmd /c npm.cmd start` in a new console, waits for HTTP 200, sends a real CTRL_C_EVENT to that
// console, then checks that port 3000 is freed. Cleans up with taskkill whatever the result.
const path = require("path");
const http = require("http");
const net = require("net");
const { execFileSync, spawnSync } = require("child_process");

const repo = path.resolve(__dirname, "../../..");
const ps = (script) =>
  spawnSync("powershell.exe", ["-NoProfile", "-EncodedCommand", Buffer.from(script, "utf16le").toString("base64")], {
    encoding: "utf8",
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = () =>
  new Promise((resolve) => {
    const req = http.get({ host: "127.0.0.1", port: 3000, path: "/", headers: { Host: "127.0.0.1:3000" } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on("error", () => resolve(null));
    req.setTimeout(2000, () => { req.destroy(); resolve(null); });
  });
const portBusy = () =>
  new Promise((resolve) => {
    const s = net.connect(3000, "127.0.0.1");
    s.on("connect", () => { s.destroy(); resolve(true); });
    s.on("error", () => resolve(false));
  });
const alive = (pid) => ps(`if (Get-Process -Id ${pid} -ErrorAction SilentlyContinue) { 'yes' } else { 'no' }`).stdout.trim();

(async () => {
  if (await portBusy()) { console.log("ABORT port 3000 busy before start"); process.exit(2); }
  // Mode "wmi": the process is created by the WMI service, outside this process tree, so it does not inherit
  // a "ignore Ctrl+C" flag from the tool that runs this script. Mode "direct": Start-Process from this tree.
  const mode = process.argv[2] || "wmi";
  console.log("mode", mode);
  const start = mode === "wmi"
    ? ps(`(Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = 'cmd.exe /c npm.cmd start'; CurrentDirectory = '${repo}' }).ProcessId`)
    : ps(`(Start-Process -FilePath cmd.exe -ArgumentList '/c','npm.cmd start' -WorkingDirectory '${repo}' -PassThru).Id`);
  const pid = Number(start.stdout.trim());
  console.log("console cmd.exe pid", pid);
  try {
    const t0 = Date.now();
    let status = null;
    while (Date.now() - t0 < 300000) { status = await get(); if (status === 200) break; await sleep(1000); }
    console.log("server answered", status, "after", Math.round((Date.now() - t0) / 1000), "s");
    if (status !== 200) process.exitCode = 1;
    else {
      const send = ps(`
Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices;
public static class K {
  [DllImport("kernel32.dll")] public static extern bool FreeConsole();
  [DllImport("kernel32.dll")] public static extern bool AttachConsole(uint p);
  [DllImport("kernel32.dll")] public static extern bool SetConsoleCtrlHandler(IntPtr h, bool add);
  [DllImport("kernel32.dll")] public static extern bool GenerateConsoleCtrlEvent(uint e, uint g);
}
"@
[K]::FreeConsole() | Out-Null
$a = [K]::AttachConsole(${pid})
[K]::SetConsoleCtrlHandler([IntPtr]::Zero, $true) | Out-Null
$g = [K]::GenerateConsoleCtrlEvent(0, 0)
Start-Sleep -Milliseconds 1500
"attach=$a generate=$g"
`);
      console.log("ctrl+c sent:", send.stdout.trim(), send.stderr.trim());
      const t1 = Date.now();
      let busy = true;
      while (Date.now() - t1 < 30000) { busy = await portBusy(); if (!busy) break; await sleep(500); }
      console.log(busy ? "RESULT port 3000 still busy 30 s after Ctrl+C" : `RESULT port 3000 free ${Date.now() - t1} ms after Ctrl+C`);
      console.log("console cmd.exe still alive after Ctrl+C:", alive(pid));
      if (busy) process.exitCode = 1;
    }
  } finally {
    try { execFileSync("taskkill", ["/pid", String(pid), "/T", "/F"], { stdio: "ignore" }); } catch {}
    await sleep(1000);
    console.log("after cleanup: port", (await portBusy()) ? "busy" : "free", "| console alive:", alive(pid));
  }
})();
