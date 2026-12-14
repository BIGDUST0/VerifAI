// Reproduces the @media check of tests/app/styles.test.ts:88-93 on mutant stylesheets.
import { readFileSync } from "node:fs";
function ruleBlock(css, selector) {
  const pattern = selector.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
  return new RegExp("(?:^|})\\s*" + pattern + "\\s*\\{([^}]*)\\}", "m").exec(css)?.[1];
}
function mediaCheck(css) {
  if ((css.match(/@media/g) ?? []).length !== 1) return false;
  const [, mobile] = css.split("@media (max-width: 47.99rem)");
  const mobileBlock = /^\s*\{([\s\S]*)\}\s*$/.exec(mobile)?.[1] ?? "";
  return (ruleBlock(mobileBlock, ".page") ?? "").includes("padding: 0 var(--space-4);");
}
const real = readFileSync("src/app/globals.css", "utf8");
const base = real.split("@media")[0];
const mutantA = base + "@media (max-width: 47.99rem) {\n  .data {\n    color: red;\n  }\n}\n\n.page {\n  padding: 0 var(--space-4);\n}\n\n.button {\n  color: red;\n}\n";
const mutantB = base + "@media (max-width: 47.99rem) {\n  .data {\n    color: red;\n  }\n}\n";
console.log("real:", mediaCheck(real), "| .page outside media, rule after:", mediaCheck(mutantA), "| no .page anywhere:", mediaCheck(mutantB));
