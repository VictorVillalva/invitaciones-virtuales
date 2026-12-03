import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  snapshotPathTemplate: "{testDir}/baseline-screenshots/{arg}{ext}",
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
    },
  },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PW_BASE_URL || "http://127.0.0.1:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    timezoneId: "America/Mexico_City",
    locale: "es-MX",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testIgnore: /visual-baseline\.spec\.ts/,
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testIgnore: /visual-baseline\.spec\.ts/,
    },
  ],
  ...(process.env.PW_EXTERNAL_SERVERS === "1"
    ? {}
    : {
        webServer: [
          {
            command: "node tests/mocks/mock-upstream-server.mjs",
            port: 4010,
            reuseExistingServer: false,
            timeout: 15_000,
          },
          {
            command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000",
            url: "http://127.0.0.1:3000",
            reuseExistingServer: false,
            timeout: 60_000,
            env: {
              BACKEND_URL: "http://127.0.0.1:4010",
              TOKEN_ACCESS_API: "SYNTHETIC_SECRET_DO_NOT_EXPOSE_98765",
              SPOTIFY_TOKEN_ENDPOINT: "http://127.0.0.1:4010/spotify-auth/token",
              SPOTIFY_API_BASE_URL: "http://127.0.0.1:4010/spotify-api/v1",
              SPOTIFY_PLAYLIST_ID: "synthPlaylistDefault01",
              SPOTIFY_PLAYLIST_ID_PAMELA: "synthPlaylistPamela02",
              SPOTIFY_EVENT_PLAYLISTS_JSON: '{"readonly-event":"synthPlaylistDefault01"}',
              SPOTIFY_PUBLIC_WRITE_EVENTS: "default,pamela",
              ALLOW_LOCAL_HTTP_UPSTREAM: "true",
            },
          },
        ],
      }),
});
