import { defineConfig, devices } from '@playwright/test';

// E2E_BASE_URL points the suite at an already running server and skips starting one.
const externalBaseUrl = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: 'npm run preview -- --port 5173',
        port: 5173,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
  use: {
    baseURL: externalBaseUrl ?? 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 5'] },
    },
  ],

});
