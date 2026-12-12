import { defineConfig } from '@playwright/test'
const run = Date.now()
const browsers = ['chromium', 'firefox', 'webkit'] as const
const address = (index: number) => 'http://127.0.0.1:' + (4393 + index)
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  timeout: 35000,
  reporter: 'list',
  expect: { timeout: 6000 },
  use: {
    viewport: { width: 390, height: 844 },
    timezoneId: 'Europe/Berlin',
    locale: 'de-DE',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: browsers.map((name, i) => ({ name, use: { browserName: name, baseURL: address(i) } })),
  // Only the double-submit test commits to a fixture calendar. Keep its writes out of read-only specs.
  webServer: [...browsers, 'orders'].map((name, i) => ({
    command: 'node dist/server/entry.mjs',
    url: address(i),
    timeout: 30000,
    reuseExistingServer: false,
    env: {
      HOST: '127.0.0.1',
      PORT: String(4393 + i),
      INVENTORY: 'fixture',
      FIXTURE_NOW: '2026-12-09T12:00:00+01:00',
      PUBLIC_STAGING: 'true',
      CONTACT_ENABLED: 'false',
      BOOKING_ORIGIN: address(i),
      SIMULATION_DB: '.work/' + name + '-' + run + '.sqlite',
      METRICS_DB: '.work/metrics-' + name + '-' + run + '.sqlite',
    },
  })),
})
