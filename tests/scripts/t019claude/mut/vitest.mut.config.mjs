// Runs tests/server/reviews.test.ts against the mutant named by the MUTANT env var.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../..");

export default defineConfig({
  root,
  resolve: {
    alias: [{ find: /^.*\/src\/server\/reviews$/, replacement: path.join(here, process.env.MUTANT + ".mjs") }],
  },
  test: { include: ["tests/server/reviews.test.ts"] },
});
