import { defineConfig } from "vitest/config";
export default defineConfig({ test: { environment: "node", include: ["tests/scripts/t023claude/*.spike.test.mjs"] } });
