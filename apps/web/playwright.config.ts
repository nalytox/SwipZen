import { defineConfig, devices } from '@playwright/test'

const channel = process.env.PW_CHANNEL

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...(channel ? { channel } : {}),
  },
  projects: [
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: [
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run dev -w @swipzen/api',
      cwd: '../..',
      // Without a session it answers 401, which Playwright accepts as a server that is ready.
      url: 'http://localhost:3000/api/v1/auth/me',
      reuseExistingServer: !process.env.CI,
      // Every test logs in from the same IP, so the default limit of 10 would answer 429 (D-023).
      env: { AUTH_RATE_LIMIT: '1000', MAIL_TRANSPORT: 'memory' },
    },
  ],
})
