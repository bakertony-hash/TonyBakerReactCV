import { defineConfig } from "vitest/config";

// Tests render the page components directly, so the React Router build plugin is not loaded here.
export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./test/setup.ts",
    include: ["test/**/*.test.{ts,tsx}"],
    css: false,
  },
});
