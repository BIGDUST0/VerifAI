import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { request } from "node:http";
import { connect } from "node:net";
import { networkInterfaces } from "node:os";
import { setTimeout as delay } from "node:timers/promises";
import ExcelJS from "exceljs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("startup", () => {
  let server: ChildProcess;
  let output = "";
  let spawnError: Error | undefined;

  beforeAll(async () => {
    await new Promise<void>((resolve, reject) => {
      const socket = connect(3000, "127.0.0.1");
      socket.once("connect", () => {
        socket.destroy();
        reject(new Error("Port 3000 is already in use"));
      });
      socket.once("error", (error: NodeJS.ErrnoException) => {
        socket.destroy();
        if (error.code === "ECONNREFUSED") resolve();
        else reject(error);
      });
    });

    server = spawn("npm.cmd", ["start"], {
      shell: true,
      windowsHide: true,
      env: { ...process.env, ANTHROPIC_API_KEY: " ", REVIEWER_FAKE_AI: "0" },
    });
    server.stdout?.on("data", (chunk) => { output += chunk.toString(); });
    server.stderr?.on("data", (chunk) => { output += chunk.toString(); });
    server.on("error", (error) => { spawnError = error; });

    const deadline = Date.now() + 300_000;
    while (Date.now() < deadline) {
      if (spawnError || server.exitCode !== null) {
        throw new Error(`Application exited before startup: ${spawnError ?? server.exitCode}\n${output}`);
      }
      try {
        const response = await fetch("http://127.0.0.1:3000/", {
          signal: AbortSignal.timeout(1000),
        });
        await response.text();
        return;
      } catch {
        await delay(200);
      }
    }
    throw new Error(`Application did not answer within 300000 ms\n${output}`);
  }, 310_000);

  afterAll(() => {
    if (server?.pid && server.exitCode === null) {
      execFileSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], {
        windowsHide: true,
        timeout: 15_000,
      });
    }
  }, 20_000);

  it("serves the page on 127.0.0.1:3000", async () => {
    expect(server.exitCode).toBe(null);
    const response = await fetch("http://127.0.0.1:3000/", {
      signal: AbortSignal.timeout(5000),
    });
    expect(response.status).toBe(200);
    expect(await response.text()).toMatch(/<h1[^>]*>Requirements Reviewer<\/h1>/);
  }, 6000);

  it("refuses connections on a non-loopback IPv4 address", async () => {
    expect(server.exitCode).toBe(null);
    const address = Object.values(networkInterfaces()).flat().find(
      (entry) => entry?.family === "IPv4" && !entry.internal,
    );
    if (!address) throw new Error("No non-loopback IPv4 address is available");

    const started = performance.now();
    const code = await new Promise<string | undefined>((resolve, reject) => {
      const socket = connect(3000, address.address);
      const timer = setTimeout(() => {
        socket.destroy();
        reject(new Error("Connection did not fail within 5000 ms"));
      }, 5000);
      socket.once("connect", () => {
        clearTimeout(timer);
        socket.destroy();
        reject(new Error("Application accepted a non-loopback connection"));
      });
      socket.once("error", (error: NodeJS.ErrnoException) => {
        clearTimeout(timer);
        socket.destroy();
        resolve(error.code);
      });
    });
    expect(code).toBe("ECONNREFUSED");
    expect(performance.now() - started).toBeLessThanOrEqual(5000);
  }, 6000);

  describe("host header", () => {
    function getWithHost(host: string, path: string) {
      return new Promise<{ status: number | undefined; body: string }>((resolve, reject) => {
        const req = request({
          hostname: "127.0.0.1",
          port: 3000,
          method: "GET",
          path,
          headers: { Host: host },
        }, (response) => {
          let body = "";
          response.setEncoding("utf8");
          response.on("data", (chunk) => { body += chunk; });
          response.once("end", () => resolve({ status: response.statusCode, body }));
          response.once("error", reject);
        });
        req.setTimeout(5000, () => req.destroy(new Error("HTTP request timed out")));
        req.once("error", reject);
        req.end();
      });
    }

    it.each(["localhost:3000", "127.0.0.1:3000"])("accepts Host %s", async (host) => {
      expect(server.exitCode).toBe(null);
      const response = await getWithHost(host, "/");
      expect(response.status).toBe(200);
      expect(response.body).toMatch(/<h1[^>]*>Requirements Reviewer<\/h1>/);
    }, 6000);

    it.each([
      { name: "rejects Host evil.example:3000", host: "evil.example:3000", path: "/" },
      { name: "rejects Host localhost without port", host: "localhost", path: "/" },
      { name: "rejects Host with a local prefix", host: "127.0.0.1:3000.evil.example", path: "/" },
      { name: "rejects Host evil.example:3000 on a path with no route", host: "evil.example:3000", path: "/does-not-exist" },
      { name: "rejects Host evil.example:3000 on /reviews", host: "evil.example:3000", path: "/reviews" },
    ])("$name", async ({ host, path }) => {
      expect(server.exitCode).toBe(null);
      const response = await getWithHost(host, path);
      expect(response.status).toBe(403);
      expect(response.body).toBe("Forbidden");
    }, 6000);
  });

  describe("template download", () => {
    it("serves the template at /template", async () => {
      expect(server.exitCode).toBe(null);
      const response = await fetch("http://127.0.0.1:3000/template", {
        signal: AbortSignal.timeout(5000),
      });
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      expect(response.headers.get("content-disposition")).toBe('attachment; filename="requirements-template-v1.xlsx"');
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await response.arrayBuffer());
      expect(workbook.worksheets.map((sheet) => sheet.name)).toEqual(["Requirements", "_meta"]);
      const sheet = workbook.getWorksheet("Requirements")!;
      expect(sheet.getCell("A1").value).toBe("ID");
      expect(sheet.getCell("B1").value).toBe("Requirement");
      expect(sheet.getCell("C1").value).toBe("Verification Method");
      expect(sheet.getCell("D1").value).toBe("Traceability");
    }, 6000);

    it("links the template from the page", async () => {
      expect(server.exitCode).toBe(null);
      const response = await fetch("http://127.0.0.1:3000/", {
        signal: AbortSignal.timeout(5000),
      });
      expect(response.status).toBe(200);
      expect(await response.text()).toContain('<a href="/template">Download template</a>');
    }, 6000);
  });

  describe("page", () => {
    it("serves the styled page with the missing key notice", async () => {
      expect(server.exitCode).toBe(null);
      const response = await fetch("http://127.0.0.1:3000/", {
        signal: AbortSignal.timeout(5000),
      });
      expect(response.status).toEqual(200);
      const body = await response.text();
      expect(body).toContain('<html lang="en"');
      expect(body).toContain("<title>Requirements Reviewer</title>");
      expect(body).toContain("The API key is missing: reviews cannot start.");
      const links = body.match(/<link\b[^>]*>/g) ?? [];
      expect(links.some((link) =>
        /\srel="stylesheet"/.test(link) && /\shref="\/_next\/static\/[^"]*\.css"/.test(link)
      )).toBe(true);
    }, 6000);
  });

  describe("reviews route", () => {
    const reviewsUrl = "http://127.0.0.1:3000/reviews";
    const localOrigin = "http://localhost:3000";
    let TWO: ArrayBuffer;

    beforeAll(async () => {
      const workbook = new ExcelJS.Workbook();
      const requirements = workbook.addWorksheet("Requirements");
      requirements.addRow(["ID", "Requirement", "Verification Method", "Traceability"]);
      requirements.addRow(["REQ-1", "The system shall start within 5 s of power-on.", "T"]);
      requirements.addRow(["REQ-2", "The system shall log every error.", "I"]);
      workbook.addWorksheet("_meta").addRow(["template_version", 1]);
      TWO = await workbook.xlsx.writeBuffer();
    });

    function postReviews(body: BodyInit, origin: string) {
      return fetch(reviewsUrl, {
        method: "POST",
        headers: { Origin: origin },
        body,
        duplex: "half",
        signal: AbortSignal.timeout(14000),
      } as RequestInit);
    }

    function stream6MiB() {
      let bytesEnqueued = 0;
      return new ReadableStream<Uint8Array>({
        pull(controller) {
          if (bytesEnqueued === 6291456) {
            controller.close();
            return;
          }
          const chunk = new Uint8Array(65536);
          controller.enqueue(chunk);
          bytesEnqueued += chunk.byteLength;
        },
      });
    }

    it("reports no review", async () => {
      expect(server.exitCode).toBe(null);
      const response = await fetch(reviewsUrl, { signal: AbortSignal.timeout(5000) });
      expect(response.status).toEqual(200);
      expect(await response.json()).toEqual({ state: "none" });
      expect(response.headers.get("access-control-allow-origin")).toEqual(null);
    }, 6000);

    it("validates an uploaded file", async () => {
      expect(server.exitCode).toBe(null);
      const response = await postReviews(new Uint8Array([1, 2, 3]), localOrigin);
      expect(response.status).toEqual(422);
      expect(await response.json()).toEqual({ result: "invalid", errors: [{ code: "V01" }], errorCount: 1 });
    }, 6000);

    it("does not start a review without a key", async () => {
      expect(server.exitCode).toBe(null);
      const response = await postReviews(TWO, localOrigin);
      expect(response.status).toEqual(503);
      expect(await response.json()).toEqual({ result: "missing_api_key", total: 2 });
      const state = await fetch(reviewsUrl, { signal: AbortSignal.timeout(5000) });
      expect(state.status).toEqual(200);
      expect(await state.json()).toEqual({ state: "none" });
    }, 6000);

    it("rejects a foreign Origin", async () => {
      expect(server.exitCode).toBe(null);
      const response = await postReviews(TWO, "http://evil.example");
      expect(response.status).toEqual(403);
      expect(await response.json()).toEqual({ result: "forbidden_origin" });
    }, 6000);

    it("rejects a 6 MiB body with Content-Length", async () => {
      expect(server.exitCode).toBe(null);
      const response = await postReviews(new Uint8Array(6291456), localOrigin);
      expect(response.status).toEqual(422);
      expect(await response.json()).toEqual({ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 });
    }, 15000);

    it("rejects a 6 MiB body without Content-Length", async () => {
      expect(server.exitCode).toBe(null);
      const response = await postReviews(stream6MiB(), localOrigin);
      expect(response.status).toEqual(422);
      expect(await response.json()).toEqual({ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 });
    }, 15000);
  });
});
