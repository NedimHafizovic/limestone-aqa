import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // saucedemo exposes stable data-test attributes; getByTestId() targets them.
    testIdAttribute: 'data-test',
  },
  projects: [
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: '*.setup.ts',
      use: { ...devices['Desktop Chrome'], baseURL: env.sauceBaseUrl },
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], baseURL: env.sauceBaseUrl },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.apiBaseUrl },
    },
  ],
});
