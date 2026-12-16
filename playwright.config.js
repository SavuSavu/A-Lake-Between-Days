import { defineConfig } from '@playwright/test'
const browserName = process.env.TEST_BROWSER || 'chromium'
export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: 'http://127.0.0.1:4189',
    browserName,
    launchOptions: browserName === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: 'npm run preview -- --port 4189 --host 127.0.0.1 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4189',
  },
  projects: [320, 390, 1280].map((width) => ({
    name: 'width-' + width,
    use: { viewport: { width, height: 844 }, reducedMotion: 'reduce' },
  })),
})
