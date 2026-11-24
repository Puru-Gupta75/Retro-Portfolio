import { defineConfig, devices } from '@playwright/test';

/**
 * Admin end-to-end tests against the Firestore EMULATOR (demo project only;
 * it can never reach a real Firebase project). Requires Java 11+ and the
 * Firebase CLI (fetched with npx). Build first: `npm run build`.
 *
 *   PW_CHANNEL=msedge npx playwright test -c playwright.admin.config.ts
 */
const PORT = Number(process.env.E2E_ADMIN_PORT ?? 3320);
const EMULATOR = '127.0.0.1:8181';
const channel = process.env.PW_CHANNEL || undefined;

export const TEST_ENV = {
  FIRESTORE_EMULATOR_HOST: EMULATOR,
  GCLOUD_PROJECT: 'demo-amber-os',
  SESSION_SECRET: 'e2e-session-secret-0123456789-abcdefghij',
  CRON_SECRET: 'e2e-cron-secret-0123456789-abcdefghijklmn',
  TOTP_ENCRYPTION_KEY: 'e2e-totp-encryption-key-0123456789-abcd',
  CONTACT_EMAIL: 'inbox@example.com',
  NEXT_TELEMETRY_DISABLED: '1',
};

export default defineConfig({
  testDir: './e2e-admin',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  timeout: 60_000,
  globalSetup: './e2e-admin/global-setup.ts',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 900 },
  },
  webServer: [
    {
      command: 'npx -y firebase-tools@13.35.1 emulators:start --only firestore --project demo-amber-os --config firebase.emulator.json',
      url: `http://${EMULATOR}/`,
      reuseExistingServer: true,
      timeout: 180_000,
    },
    {
      command: `npx next start -p ${PORT}`,
      url: `http://127.0.0.1:${PORT}/`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: TEST_ENV,
    },
  ],
});
