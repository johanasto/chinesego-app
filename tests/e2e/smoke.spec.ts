// Prueba humo de sistema (T007): la web exportada abre, está aislada (COOP/COEP)
// y la pantalla inicial no tiene fallos graves de accesibilidad.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('la app web abre con aislamiento de origen y sin fallos graves de accesibilidad', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Mandarín de Calle' })).toBeVisible();
  expect(await page.evaluate(() => self.crossOriginIsolated)).toBe(true);

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(serious).toEqual([]);
});
