// Prueba de sistema de la US9 (quickstart §2.9) en la web: el service worker deja estudiar
// sin conexión (RF-17c, RNF-02) y una versión nueva llega con el aviso "Nueva versión
// lista" sin cortar nada (RF-17a): esa prueba está en us9-nueva-version.spec.ts, que corre
// sola al final porque cambia dist/sw.js (D-07 de docs/defectos.md).
import { expect, test } from '@playwright/test';

import { answerOne, controlled, skipWelcome } from './support';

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

test('web instalable: manifest en español con iconos', async ({ page }) => {
  await page.goto('/');
  const manifest = await (await page.request.get('/manifest.json')).json();
  expect(manifest).toMatchObject({ lang: 'es', display: 'standalone', start_url: '/' });
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(['192x192', '512x512']);
  expect(await page.getAttribute('html', 'lang')).toBe('es');
});
