// Pruebas de sistema web (ADR 0005). Sirven la exportación estática de `dist/`
// con las cabeceras de producción y prueban en tema claro y oscuro.
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const SOLO_AL_FINAL = /us9-nueva-version\.spec\.ts/;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  // 60 s: cada contexto precarga ~30 MB de audio en el service worker; con todas las pruebas
  // en paralelo, una prueba de 6 s llegó a pasar de 30 s (docs/defectos.md, D-07).
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium-claro', testIgnore: SOLO_AL_FINAL, use: { ...devices['Pixel 7'], colorScheme: 'light' } },
    { name: 'chromium-oscuro', testIgnore: SOLO_AL_FINAL, use: { ...devices['Pixel 7'], colorScheme: 'dark' } },
    // Cambia dist/sw.js, que comparten todas las pruebas: corre sola, después de las demás.
    {
      name: 'chromium-actualizacion',
      testMatch: SOLO_AL_FINAL,
      dependencies: ['chromium-claro', 'chromium-oscuro'],
      use: { ...devices['Pixel 7'], colorScheme: 'light' },
    },
  ],
  webServer: {
    command: `npx serve dist --single --listen ${PORT} --config ../serve.json`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
});
