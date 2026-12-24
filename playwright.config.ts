import { defineConfig, devices } from '@playwright/test';

// SITE_DIST tests the Blood build as it is published: wrangler.jsonc's folder, behind the Worker. Build it first.
const server = process.env.SITE_DIST
  ? 'bunx wrangler dev --ip 127.0.0.1 --port 4322'
  : 'bun run build && bun run preview --host 127.0.0.1 --port 4322';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4322', trace: 'retain-on-failure', reducedMotion: 'reduce',
    // Linux otherwise rounds each letter's width to a whole pixel, and the type tests measure letters.
    launchOptions: { args: ['--font-render-hinting=none'] } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: server,
    url: 'http://127.0.0.1:4322',
    env: { ASTRO_PREVIEW_BACKGROUND: '1' },
    reuseExistingServer: !process.env.CI,
  },
});
