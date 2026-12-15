import { defineConfig } from "vitest/config";
export default defineConfig({ test: { environment: "node", include: ["tests/scripts/t025review/build/*.spike.test.mjs"] } });
