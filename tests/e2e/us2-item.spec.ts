// Prueba de sistema de la US2 (quickstart §2.3): ficha de un ítem coloquial y de uno neutro.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { skipWelcome } from './support';

const serious = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

test('ficha de un ítem coloquial: etiquetas, aviso de estado y "de libro"', async ({ page }) => {
  await page.goto('/item/c001');
  await expect(page.getByText('⚠ Revisado por IA, pendiente de nativo')).toBeVisible();
  await expect(page.getByLabel('Registro: Coloquial')).toBeVisible();
  await expect(page.getByLabel('Región: Norte')).toBeVisible();
  await expect(page.getByText('De libro: 没关系')).toBeVisible();
  await expect(page.getByText(/Fuente: .* · Licencia: /)).toBeVisible();
  expect(await serious(page)).toEqual([]);
});

test('ficha de un ítem neutro: sin etiqueta coloquial y con su estado', async ({ page }) => {
  await page.goto('/item/c009');
  await expect(page.getByLabel('Registro: Neutro')).toBeVisible();
  await expect(page.getByText(/^⚠ /)).toBeVisible();
  expect(await serious(page)).toEqual([]);
});

test('desde la sesión se abre la ficha y se vuelve al mismo punto', async ({ page }) => {
  await skipWelcome(page);
  await page.getByRole('button', { name: 'Empezar sesión' }).click();
  await page.getByRole('radiogroup').getByRole('button').first().click();
  await page.getByRole('button', { name: 'Ver ficha completa' }).click();
  await expect(page.getByRole('heading', { name: 'Ficha' })).toBeVisible();
  await page.getByRole('button', { name: 'Volver' }).click();
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible();
});

test('un ítem que no existe muestra un mensaje claro', async ({ page }) => {
  await page.goto('/item/w9999');
  await expect(page.getByText('No encontramos este ítem en tu contenido.')).toBeVisible();
});
