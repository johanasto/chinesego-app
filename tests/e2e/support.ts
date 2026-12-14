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
