
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: false,
    env: {
      NODE_ENV: "test",
    },
    setupFiles: ["./tests/setup.js"],
    testTimeout: 15000,
    hookTimeout: 15000,
    fileParallelism: false,
    maxWorkers: 1,
  },
});
