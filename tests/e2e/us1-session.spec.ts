// Prueba de sistema de la US1 (T036): sesión completa sin red, con cierre a mitad y retomar.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { skipWelcome } from './support';

const seriousViolations = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

const progress = async (page: Page) => {
  const text = await page.getByText(/^\d+ de \d+$/).textContent();
  const [current, total] = (text ?? '').split(' de ').map(Number);
  return { current: current ?? 0, total: total ?? 0 };
};

/** Responde la actividad visible, sea del tipo que sea. */
const answerOne = async (page: Page) => {
  const before = (await progress(page)).current;
  const reveal = page.getByRole('button', { name: /Mostrar lectura|Ya lo dije: ver respuesta/ });
  if (await reveal.isVisible()) {
    await reveal.click();
    await page.getByRole('button', { name: 'Bien', exact: true }).click();
  } else {
    await page.getByRole('radiogroup').getByRole('button').first().click();
    await page.getByRole('button', { name: 'Continuar' }).click();
  }
  // 10 s: con todas las pruebas en paralelo, el último paso (ir a "fin") a veces tarda más de 5 s.
  // Cada lectura del contador espera como mucho 0,5 s: si la página pasa a "fin" justo
  // mientras se lee, el contador desaparece y la lectura no debe quedarse esperando.
  const current = async () => {
    if (page.url().endsWith('/sesion/fin')) return Infinity;
    const text = await page.getByText(/^\d+ de \d+$/).textContent({ timeout: 500 }).catch(() => null);
    return text ? Number(text.split(' de ')[0]) : before;
  };
  await expect.poll(current, { timeout: 10_000 }).toBeGreaterThan(before);
};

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
