import { defineConfig, devices } from '@playwright/test';

// Use BASE_URL env var if provided (for preview/production testing), otherwise default to local dev server
const baseURL = process.env.BASE_URL || 'http://localhost:3004';
const skipWebServer = !!process.env.BASE_URL; // Skip local web server when testing against deployed URL

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on',
  },
  projects: [
    // Mobile viewports (9 total as specified)
    {
      name: 'Mobile 320x568',
      use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 568 }, userAgent: devices['iPhone SE'].userAgent, hasTouch: true },
    },
    {
      name: 'Mobile 360x800',
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 }, userAgent: devices['Galaxy S9+'].userAgent, hasTouch: true },
    },
    {
      name: 'Mobile 375x812',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, userAgent: devices['iPhone 12'].userAgent, hasTouch: true },
    },
    {
      name: 'Mobile 390x844',
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, userAgent: devices['iPhone 14 Pro'].userAgent, hasTouch: true },
    },
    {
      name: 'Mobile 412x915',
      use: { ...devices['Desktop Chrome'], viewport: { width: 412, height: 915 }, userAgent: devices['iPhone 14 Pro Max'].userAgent, hasTouch: true },
    },
    {
      name: 'Mobile 430x932',
      use: { ...devices['Desktop Chrome'], viewport: { width: 430, height: 932 }, userAgent: devices['Galaxy S24'].userAgent, hasTouch: true },
    },
    // Tablet
    {
      name: 'Tablet 768x1024',
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, userAgent: devices['iPad Pro 11'].userAgent, hasTouch: true },
    },
    // Desktop
    {
      name: 'Desktop 1440x900',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'Desktop 1920x1080',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
  ],
  webServer: process.env.BASE_URL ? undefined : {
    command: 'PORT=3004 npm run dev',
    url: 'http://localhost:3004',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});