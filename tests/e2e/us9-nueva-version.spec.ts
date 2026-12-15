// Prueba de sistema de la US9 (quickstart §2.9): una versión nueva llega con el aviso "Nueva
// versión lista" sin cortar nada (RF-17a). La versión N+1 se simula cambiando dist/sw.js un
// momento (el navegador comprueba ese archivo directamente en el servidor). Como ese archivo
// lo comparten todas las pruebas, esta corre sola y al final, en su propio proyecto de
// playwright.config.ts (D-07 de docs/defectos.md: antes, a veces otra prueba veía el aviso).
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { answerOne, controlled, skipWelcome } from './support';

const SW_PATH = path.join(__dirname, '../../dist/sw.js');

test('versión nueva: se descarga sola, avisa y se aplica al pulsar "Reiniciar"', async ({ page }) => {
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
