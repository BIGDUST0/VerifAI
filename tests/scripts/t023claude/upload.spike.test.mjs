// @vitest-environment jsdom
// Spike: file input change, POST then immediate GET chained, focus on p tabindex -1, input remount via key.
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement as h, useEffect, useRef, useState } from "react";

function Upload() {
  const [file, setFile] = useState(null);
  const [gen, setGen] = useState(0);
  const [text, setText] = useState("");
  const [focusNow, setFocusNow] = useState(0);
  const ref = useRef(null);
  useEffect(() => { if (focusNow) ref.current?.focus(); }, [focusNow]);
  async function send() {
    const r = await fetch("/reviews", { method: "POST", body: file });
    let t = "post " + r.status;
    if (r.status === 409) {
      const g = await fetch("/reviews", { cache: "no-store" });
      const b = await g.json();
      t += " get " + b.state;
    } else {
      const b = await r.json();
      t += " " + b.result;
    }
    setFile(null); setGen((x) => x + 1); setText(t); setFocusNow((x) => x + 1);
  }
  return h("div", null,
    h("label", { htmlFor: "f" }, "File in the template format (.xlsx)"),
    h("input", { key: gen, id: "f", type: "file", accept: ".xlsx", onChange: (e) => setFile(e.target.files?.[0] ?? null) }),
    h("button", { type: "button", disabled: file === null, onClick: send }, "Review file"),
    h("div", { id: "outcome" }, text && h("p", { ref, tabIndex: -1 }, text)));
}
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
const step = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
it("uploads and chains", async () => {
  vi.useFakeTimers();
  const f = vi.fn()
    .mockImplementationOnce(async () => Response.json({ result: "review_running" }, { status: 409 }))
    .mockImplementationOnce(async () => Response.json({ state: "running", processed: 5, total: 12 }));
  vi.stubGlobal("fetch", f);
  render(h(Upload));
  const input = screen.getByLabelText("File in the template format (.xlsx)");
  const button = screen.getByRole("button");
  expect(button.disabled).toBe(true);
  const file = new File(["x"], "requirements.xlsx");
  fireEvent.change(input, { target: { files: [file] } });
  expect(button.disabled).toBe(false);
  fireEvent.click(button);
  await step(0);
  console.log("calls after one step", f.mock.calls.length, document.querySelector("#outcome").textContent);
  await step(0);
  expect(f.mock.calls).toHaveLength(2);
  expect(f.mock.calls[0][1].body).toBe(file);
  expect(f.mock.calls[0]).toEqual(["/reviews", { method: "POST", body: file }]);
  expect(document.querySelector("#outcome p").textContent).toBe("post 409 get running");
  expect(document.activeElement).toBe(document.querySelector("#outcome p"));
  const input2 = screen.getByLabelText("File in the template format (.xlsx)");
  expect(input2).not.toBe(input);
  expect(button.disabled).toBe(true);
});
