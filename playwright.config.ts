import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end + accessibility checks against a production build.
 *
 * Content comes from a fixture directory (CONTENT_FIXTURE_DIR, used only when
 * no Firestore credentials are configured), so no secrets are needed.
 * Locally, set PW_CHANNEL=msedge (or chrome) to use an installed browser;
 * CI installs Playwright's Chromium.
 */
const PORT = Number(process.env.E2E_PORT ?? 3310);
const channel = process.env.PW_CHANNEL || undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  timeout: 60_000,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel, viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      CONTENT_FIXTURE_DIR: process.env.CONTENT_FIXTURE_DIR ?? 'e2e/fixtures',
      NEXT_TELEMETRY_DISABLED: '1',
    },
  },
});
