// Prueba de sistema de RF-11.2 (T076a/T076b): elegir la voz en Ajustes, escuchar la muestra,
// que se recuerde tras recargar y que el audio de la ficha suene sin errores.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { skipWelcome } from './support';

const serious = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

test('elegir "Hombre 2", escuchar la muestra y que se recuerde', async ({ page }) => {
  const audioRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('.opus')) audioRequests.push(request.url());
  });
  await skipWelcome(page);
  await page.goto('/ajustes');

  const voices = page.getByRole('radiogroup', { name: 'Voz' });
  await expect(voices.getByRole('radio')).toHaveCount(4);
  await expect(voices.getByRole('radio', { name: /^Mujer 1 \(por defecto\), elegido/ })).toBeVisible();
  await expect(page.getByText(/Todas son voces sintéticas/)).toBeVisible();
  expect(await serious(page)).toEqual([]);

  await voices.getByRole('radio', { name: /^Hombre 2/ }).click();
  await expect(page.getByText('Voz guardada. Suena así desde el siguiente audio.')).toBeVisible();
  await page.getByRole('button', { name: 'Escuchar esta voz' }).click();
  await expect.poll(() => audioRequests.some((url) => url.includes('kokoro-yunjian'))).toBe(true);
  await expect(page.getByText('Este audio no está en el teléfono.')).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole('radiogroup', { name: 'Voz' }).getByRole('radio', { name: /^Hombre 2, elegido/ })).toBeVisible();

  // La ficha suena con la voz elegida.
  await page.goto('/item/w147');
  await page.getByRole('button', { name: /Escuchar/ }).first().click();
  await expect.poll(() => audioRequests.filter((url) => url.includes('kokoro-yunjian')).length).toBeGreaterThan(1);
});
