import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "theme.spec.js",
  webServer: {
    command:
      "vite preview --outDir docs --host 127.0.0.1 --port 4179 --strictPort",
    url: "http://127.0.0.1:4179",
  },
  use: {
    baseURL: "http://127.0.0.1:4179",
    channel: process.env.PLAYWRIGHT_CHANNEL,
    colorScheme: "light",
  },
});
