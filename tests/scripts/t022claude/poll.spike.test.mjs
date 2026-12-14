// @vitest-environment jsdom
// Spike: a polling component (setTimeout after each response) driven by Vitest fake timers + RTL act.
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { createElement as h, useEffect, useState } from "react";

function Poller() {
  const [text, setText] = useState("");
  useEffect(() => {
    let timer; let stopped = false;
    async function ask() {
      try {
        const r = await fetch("/reviews", { cache: "no-store" });
        if (r.status !== 200) throw new Error("status");
        const b = await r.json();
        if (stopped) return;
        setText(`${b.state} ${b.processed ?? ""}`);
        if (b.state === "running") timer = setTimeout(ask, 1000);
      } catch { if (!stopped) { setText("retry"); timer = setTimeout(ask, 1000); } }
    }
    ask();
    return () => { stopped = true; clearTimeout(timer); };
  }, []);
  return h("div", { role: "status" }, text);
}
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
it("polls with fake timers", async () => {
  vi.useFakeTimers();
  const f = vi.fn()
    .mockResolvedValueOnce(Response.json({ state: "running", processed: 0, total: 12 }))
    .mockRejectedValueOnce(new TypeError("fetch failed"))
    .mockResolvedValueOnce(Response.json({}, { status: 500 }))
    .mockResolvedValueOnce(Response.json({ state: "done", processed: 12, total: 12, results: [] }));
  vi.stubGlobal("fetch", f);
  const { unmount } = render(h(Poller));
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(screen.getByRole("status").textContent).toBe("running 0");
  await act(() => vi.advanceTimersByTimeAsync(999));
  expect(f).toHaveBeenCalledTimes(1);
  await act(() => vi.advanceTimersByTimeAsync(1));
  expect(f).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("status").textContent).toBe("retry");
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(f).toHaveBeenCalledTimes(3);
  expect(screen.getByRole("status").textContent).toBe("retry");
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(f).toHaveBeenCalledTimes(4);
  expect(screen.getByRole("status").textContent).toBe("done 12");
  await act(() => vi.advanceTimersByTimeAsync(5000));
  expect(f).toHaveBeenCalledTimes(4);
  unmount();
});
