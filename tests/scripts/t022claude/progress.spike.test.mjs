// @vitest-environment jsdom
import { expect, it } from "vitest";
import { render } from "@testing-library/react";
import { createElement as h } from "react";
it("progress attributes", () => {
  const { container, rerender } = render(h("progress", { max: 120, value: 0, "aria-label": "Review progress" }));
  const p = container.querySelector("progress");
  console.log("attr", p.getAttribute("max"), p.getAttribute("value"), "prop", p.max, p.value, p.constructor.name);
  rerender(h("progress", { max: 120, value: 40, "aria-label": "Review progress" }));
  console.log("after", p.getAttribute("value"), p.value);
  expect(true).toBe(true);
});
