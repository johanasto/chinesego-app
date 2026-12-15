// Ayudas compartidas por las pruebas de sistema.
import { expect, type Page } from '@playwright/test';

/** Completa la bienvenida por el camino más corto: de cero, sin plan, ritmo Estándar. */
export const skipWelcome = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sí, empiezo de cero' }).click();
  await page.getByRole('button', { name: 'Ahora no' }).click();
  await page.getByRole('button', { name: 'Empezar' }).click();
  await page.getByRole('button', { name: 'Ir a Hoy' }).click();
  await expect(page.getByRole('button', { name: /Empezar sesión|Continuar sesión/ })).toBeVisible();
};

/** Avance de la sesión: "N de M". */
export const progress = async (page: Page) => {
  const text = await page.getByText(/^\d+ de \d+$/).textContent();
  const [current, total] = (text ?? '').split(' de ').map(Number);
  return { current: current ?? 0, total: total ?? 0 };
};

/** Responde la actividad visible, sea del tipo que sea. */
export const answerOne = async (page: Page) => {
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

/** Espera a que el service worker controle la página (tras la primera visita, al recargar). */
export const controlled = async (page: Page) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
};
