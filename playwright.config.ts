// Pruebas de sistema web (ADR 0005). Sirven la exportación estática de `dist/`
// con las cabeceras de producción y prueban en tema claro y oscuro.
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium-claro', use: { ...devices['Pixel 7'], colorScheme: 'light' } },
    { name: 'chromium-oscuro', use: { ...devices['Pixel 7'], colorScheme: 'dark' } },
  ],
  webServer: {
    command: `npx serve dist --single --listen ${PORT} --config ../serve.json`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
});
