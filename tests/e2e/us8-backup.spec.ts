// Prueba de sistema de la US8 (quickstart §2.8): exportar, abrir en un navegador limpio e
// importar; un archivo malo se rechaza sin tocar nada; aviso a los 7 días (RF-20).
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { answerOne, skipWelcome } from './support';

const serious = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

const exportBackup = async (page: Page) => {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar mi progreso' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^mandarin-de-calle-respaldo-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(page.getByText(/Respaldo listo:/)).toBeVisible();
  return file.path();
};

const chooseFile = async (page: Page, file: { name: string; mimeType: string; buffer: Buffer } | string) => {
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Importar un respaldo' }).click();
  await (await chooser).setFiles(file);
};

test('exportar → navegador limpio → importar: vuelve todo el progreso', async ({ page, browser }) => {
  await skipWelcome(page);
  await page.getByRole('button', { name: 'Empezar sesión' }).click();
  await answerOne(page);
  await answerOne(page);
  await page.getByRole('button', { name: 'Guardar y salir' }).click();
  await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
  await page.getByRole('radio', { name: /^Oscuro/ }).click();
  await expect(page.getByText('Aún no has hecho ningún respaldo.')).toBeVisible();
  const path = await exportBackup(page);
  await expect(page.getByText(/^Último respaldo: /)).toBeVisible();
  expect(await serious(page)).toEqual([]);

  // Otro "teléfono": un contexto nuevo, sin datos.
  const other = await (await browser.newContext({ ...test.info().project.use })).newPage();
  await other.goto('/');
  await other.getByRole('button', { name: 'Recuperar un respaldo' }).click();
  await chooseFile(other, path!);
  await expect(other.getByText(/^Respaldo del .*: 2 palabras y frases y 1 día de estudio\.$/)).toBeVisible();
  await expect(other.getByText('Reemplazará todo el progreso de este dispositivo. No se puede deshacer.')).toBeVisible();
  expect(await serious(other)).toEqual([]);
  await other.getByRole('button', { name: 'Reemplazar mi progreso' }).click();
  await expect(other.getByText('Progreso recuperado del respaldo.')).toBeVisible();
  await expect(other.getByRole('radio', { name: 'Oscuro, elegido' })).toBeVisible();

  // Sin pasar otra vez por la bienvenida: la sesión de hoy sigue donde estaba.
  await other.getByRole('button', { name: 'Volver' }).click();
  await expect(other.getByRole('button', { name: 'Continuar sesión' })).toBeVisible();
  await other.getByRole('button', { name: 'Continuar sesión' }).click();
  await expect(other.getByText(/^3 de \d+$/)).toBeVisible();
});

test.describe('un archivo malo se rechaza con su motivo y no toca nada', () => {
  for (const [name, contents, reason] of [
    ['dañado', '{"format": "mandarin-de-calle-backup", ', /está dañado o no es un respaldo/],
    ['de otra app', '{"version": 1, "notas": []}', /no es un respaldo de Mandarín de Calle/],
    [
      'de una versión más nueva',
      JSON.stringify({ format: 'mandarin-de-calle-backup', formatVersion: 99 }),
      /versión más nueva de la app/,
    ],
  ] as const) {
    test(name, async ({ page }) => {
      await skipWelcome(page);
      await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
      await chooseFile(page, { name: 'respaldo.json', mimeType: 'application/json', buffer: Buffer.from(contents) });
      await expect(page.getByRole('alert').filter({ hasText: reason })).toBeVisible();
      await expect(page.getByText(/Tus datos actuales no se han tocado\./)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Reemplazar mi progreso' })).toHaveCount(0);
      await page.getByRole('button', { name: 'Volver' }).click();
      await expect(page.getByRole('button', { name: 'Empezar sesión' })).toBeVisible();
    });
  }
});

test('RF-20: pasados 7 días sin respaldo, Hoy lo recuerda y se hace desde ahí', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 14, 19, 0) });
  await skipWelcome(page);
  await expect(page.getByText('Guarda una copia de tu progreso')).toHaveCount(0);

  await page.clock.setSystemTime(new Date(2026, 11, 22, 19, 0));
  await page.reload();
  await expect(page.getByText('Guarda una copia de tu progreso')).toBeVisible();
  expect(await serious(page)).toEqual([]);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Hacer respaldo ahora' }).click();
  await download;
  await expect(page.getByText(/^Respaldo listo: mandarin-de-calle-respaldo-2026-12-22\.json/)).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: /Empezar sesión|Continuar sesión/ })).toBeVisible();
  await expect(page.getByText('Guarda una copia de tu progreso')).toHaveCount(0);
});
