// Prueba de sistema de la US1 (T036): sesión completa sin red, con cierre a mitad y retomar.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { answerOne, progress, skipWelcome } from './support';

const seriousViolations = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

test('sin terminar la sesión, "fin" no la da por completada y vuelve a Hoy (D-02)', async ({ page }) => {
  await skipWelcome(page);
  // D-01: Hoy ya no dice que el contenido es de prueba y sin audio.
  await expect(page.getByText(/sin audio todavía/)).toHaveCount(0);
  // D-05: la prueba técnica (T003) no va en la app publicada.
  await expect(page.getByRole('button', { name: /Prueba técnica/ })).toHaveCount(0);
  await page.goto('/sesion/fin');
  await expect(page.getByRole('button', { name: 'Empezar sesión' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '¡Sesión completada!' })).toHaveCount(0);
});

test('sesión completa sin conexión, con guardar y salir a mitad y retomar', async ({ page, context }) => {
  await skipWelcome(page);

  // A partir de aquí, sin red (RNF-05): el núcleo del estudio no la necesita.
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Empezar sesión' }).click();
  await expect(page.getByText(/^1 de \d+$/)).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  const { total } = await progress(page);
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < 3; i++) await answerOne(page);

  // Guardar y salir: en Hoy se ve el avance y se puede continuar.
  await page.getByRole('button', { name: 'Guardar y salir' }).click();
  await expect(page.getByText(`Vas por 3 de ${total}`)).toBeVisible();
  await page.getByRole('button', { name: 'Continuar sesión' }).click();
  await expect(page.getByText(`4 de ${total}`, { exact: true })).toBeVisible();

  // Cierre a la fuerza (recargar la página) y retomar exactamente donde iba (RF-06.2).
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByText(`4 de ${total}`, { exact: true })).toBeVisible();
  await context.setOffline(true);

  for (let i = 3; i < total; i++) await answerOne(page);

  await expect(page).toHaveURL(/\/sesion\/fin$/);
  await expect(page.getByRole('heading', { name: '¡Sesión completada!' })).toBeVisible();
  await expect(page.getByText(`${total} actividades hechas`)).toBeVisible();
  await expect(page.getByText(/^Mañana: \d+ repasos$/)).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  await page.getByRole('button', { name: 'Volver a Hoy' }).click();
  await expect(page.getByText('Sesión de hoy completada')).toBeVisible();
});
