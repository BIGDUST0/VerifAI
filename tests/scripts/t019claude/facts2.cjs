// Content-Length on a Request with a stream body, and the pulls made without reading.
(async () => {
  let pulled = 0;
  const chunk = new Uint8Array(65536);
  const stream = new ReadableStream({
    pull(controller) {
      if (pulled >= 6 * 1048576) { controller.close(); return; }
      pulled += chunk.byteLength;
      controller.enqueue(chunk);
    },
  });
  const request = new Request("http://127.0.0.1:3000/reviews", {
    method: "POST", body: stream, duplex: "half",
    headers: { Origin: "http://localhost:3000", "Content-Length": "5242881" },
  });
  await new Promise((r) => setTimeout(r, 50));
  console.log("content-length:", request.headers.get("content-length"), "pulled without reading:", pulled);
  const r2 = new Request("http://x/", { method: "POST", body: new Uint8Array(10) });
  console.log("uint8 body content-length header:", r2.headers.get("content-length"));
})();
