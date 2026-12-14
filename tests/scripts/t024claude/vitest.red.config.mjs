// Red run for the T-024 review: serves the HEAD version of src/review/verdict-memory.ts.
import { execSync } from "node:child_process";
import { defineConfig } from "vitest/config";

const head = execSync("git show HEAD:src/review/verdict-memory.ts", { encoding: "utf8" });

export default defineConfig({
  plugins: [{
    name: "head-verdict-memory",
    enforce: "pre",
    load(id) {
      if (id.replace(/\\/g, "/").endsWith("src/review/verdict-memory.ts")) return head;
    },
  }],
  test: { environment: "node", include: ["tests/review/verdict-memory-rename.test.ts"] },
});
