// Prueba de sistema de la US9 (quickstart §2.9) en la web: el service worker deja estudiar
// sin conexión (RF-17c, RNF-02) y una versión nueva llega con el aviso "Nueva versión
// lista" sin cortar nada (RF-17a). La versión N+1 se simula cambiando dist/sw.js un
// momento (el navegador comprueba ese archivo directamente en el servidor).
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { answerOne, skipWelcome } from './support';

const SW_PATH = path.join(__dirname, '../../dist/sw.js');

/** Espera a que el service worker controle la página (tras la primera visita, al recargar). */
const controlled = async (page: Page) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
};

test('sin conexión: la app abre y se puede estudiar; Ajustes dice "Al día"', async ({ page, context }) => {
  await skipWelcome(page);
  await controlled(page);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: /Empezar sesión|Continuar sesión/ })).toBeVisible();
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(true); // SQLite web lo necesita
  await page.getByRole('button', { name: /Empezar sesión|Continuar sesión/ }).click();
  await answerOne(page);
  await page.getByRole('button', { name: 'Guardar y salir' }).click();
  await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
  await expect(page.getByText('Al día.', { exact: true })).toBeVisible();
  await context.setOffline(false);
});

test('versión nueva: se descarga sola, avisa y se aplica al pulsar "Reiniciar"', async ({ page }, info) => {
  // Cambia un archivo compartido (dist/sw.js): se prueba una sola vez, en el tema claro.
  test.skip(info.project.name !== 'chromium-claro', 'cambia dist/sw.js: una sola ejecución');
  await skipWelcome(page);
  await controlled(page);
  await page.getByRole('button', { name: 'Empezar sesión' }).click();
  await answerOne(page);
  await expect(page.getByText('Nueva versión lista')).toHaveCount(0);

  // Se publica N+1 mientras el estudiante está en plena sesión.
  const original = readFileSync(SW_PATH, 'utf8');
  try {
    writeFileSync(SW_PATH, `${original}\n// versión de prueba N+1\n`);
    await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
    await expect(page.getByText('Nueva versión lista')).toBeVisible();
    // No corta nada: la sesión sigue en pantalla y se puede seguir respondiendo.
    await answerOne(page);
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);

    await page.getByRole('button', { name: 'Nueva versión lista: reiniciar la app' }).click();
    await expect(page.getByText('Nueva versión lista')).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: /Empezar sesión|Continuar sesión|Volver|Guardar y salir/ }).first(),
    ).toBeVisible();
    // La versión nueva está activa: ya no queda ninguna esperando.
    expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).waiting === null)).toBe(true);
    // El progreso sigue ahí tras la actualización.
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Continuar sesión' })).toBeVisible();
    await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
    await expect(page.getByText('Al día.', { exact: true })).toBeVisible();
  } finally {
    writeFileSync(SW_PATH, original); // volver a dejar la versión N
  }
});

test('web instalable: manifest en español con iconos', async ({ page }) => {
  await page.goto('/');
  const manifest = await (await page.request.get('/manifest.json')).json();
  expect(manifest).toMatchObject({ lang: 'es', display: 'standalone', start_url: '/' });
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(['192x192', '512x512']);
  expect(await page.getAttribute('html', 'lang')).toBe('es');
});
