// Prueba de sistema de la US3 (quickstart §2.5): cambiar el ritmo cambia la fecha al
// momento y la sesión de hoy (si no se empezó) pasa a 5 nuevos.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { skipWelcome } from './support';

test('cambiar a Relajado recalcula la fecha y la sesión de hoy', async ({ page }) => {
  await skipWelcome(page);
  await expect(page.getByText('0 repasos · 10 nuevos · 4 para decir en voz alta')).toBeVisible();

  await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
  const relaxed = page.getByRole('radio', { name: /^Relajado/ });
  const standard = page.getByRole('radio', { name: /^Estándar, elegido/ });
  await expect(standard).toBeVisible();
  const relaxedDate = (await relaxed.getAttribute('aria-label')) ?? '';
  expect(relaxedDate).toMatch(/HSK 1: \d+ de \w+ de \d{4}/);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

  await relaxed.click();
  await expect(page.getByRole('radio', { name: /^Relajado, elegido/ })).toBeVisible();
  await expect(page.getByText(/Ritmo guardado: Relajado/)).toBeVisible();

  await page.getByRole('button', { name: 'Volver' }).click();
  await expect(page.getByText(/· 5 nuevos ·/)).toBeVisible();
});
