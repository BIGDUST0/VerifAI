import { defineConfig } from "vitest/config";
export default defineConfig({ test: { environment: "node", include: ["tests/scripts/t024claude/*.spike.test.mjs"] } });
