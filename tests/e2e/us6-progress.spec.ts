// Prueba de sistema de la US6 (quickstart §2.6): con un reloj de prueba, el cambio de semana
// del domingo 23:59:59 al lunes 00:00 se cuenta bien, sin mensajes de pérdida.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { answerOne, skipWelcome } from './support';

test('domingo cuenta en su semana; el lunes empieza una "nueva semana" sin culpa', async ({ page }) => {
  // Domingo 13 de diciembre de 2026, 23:55.
  await page.clock.install({ time: new Date(2026, 11, 13, 23, 55) });
  await skipWelcome(page);
  await page.getByRole('button', { name: 'Empezar sesión' }).click();
  await answerOne(page);
  await page.getByRole('button', { name: 'Guardar y salir' }).click();

  await page.getByRole('button', { name: 'Mi progreso' }).click();
  await expect(page.getByText('Esta semana', { exact: true })).toBeVisible();
  await expect(page.getByText('1 de 5 días')).toBeVisible();
  await expect(page.getByText('Semanas constantes en total: 0')).toBeVisible();
  await expect(page.getByText('Días estudiados en el último año: 1')).toBeVisible();
  // El primer sello empieza a medio estampar (solo en lo visual).
  await expect(page.getByRole('img', { name: 'Sello de 胡同: en curso, 50 %' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

  // Lunes 14, 00:00: nueva semana. Nada de "perdiste", nada en rojo.
  await page.clock.setSystemTime(new Date(2026, 11, 14, 0, 0, 0));
  await page.reload();
  await expect(page.getByText('Nueva semana')).toBeVisible();
  await expect(page.getByText('0 de 5 días')).toBeVisible();
  await expect(page.getByText('Días estudiados en el último año: 1')).toBeVisible();
  await expect(page.getByText(/perd|racha|rota/i)).toHaveCount(0);
});
