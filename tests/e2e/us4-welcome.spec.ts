// Prueba de sistema de la US4 (quickstart §2.5): instalación limpia → bienvenida en 3 pasos.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import items from '../../content/packs/hsk1/items.json';
import units from '../../content/packs/hsk1/units.json';

// La prueba de nivel empieza por el primer ítem en orden de estudio del paquete incluido.
const firstUnit = [...units].sort((a, b) => a.orden - b.orden)[0]!;
const first = items.find((item) => item.id === firstUnit.items[0])!;

const serious = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

test('"ya sé algo": prueba de nivel, plan y ritmo; lo acertado no sale como nuevo', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/bienvenida$/);
  await expect(page.getByRole('heading', { name: 'Mandarín de Calle' })).toBeVisible();
  expect(await serious(page)).toEqual([]);

  await page.getByRole('button', { name: 'Ya sé algo' }).click();
  await page.getByRole('button', { name: 'Hacer la prueba' }).click();

  // Acierta la primera y responde "No lo sé" al resto.
  await expect(page.getByText(/^1 de \d+$/)).toBeVisible();
  const total = Number((await page.getByText(/^1 de \d+$/).textContent())?.split(' de ')[1]);
  expect(await serious(page)).toEqual([]);
  await page.getByRole('button', { name: first.es, exact: true }).click();
  for (let i = 1; i < total; i++) await page.getByRole('button', { name: 'No lo sé' }).click();
  await expect(page.getByRole('heading', { name: `Conocías 1 de ${total}` })).toBeVisible();
  await page.getByRole('button', { name: 'Seguir' }).click();

  // Plan con validación: hora mal escrita → aviso con texto.
  await page.getByLabel('Después de…').fill('almorzar');
  await page.getByLabel('En…').fill('la cocina');
  await page.getByLabel('A las (hora)').fill('25:00');
  await page.getByRole('button', { name: 'Guardar mi plan' }).click();
  await expect(page.getByText('⚠ Escribe la hora así: 14:00.')).toBeVisible();
  await page.getByRole('button', { name: 'Sugerencia de hora: 14:00' }).click();
  await expect(page.getByText('Tu plan: después de almorzar, en la cocina, a las 14:00.')).toBeVisible();
  expect(await serious(page)).toEqual([]);
  await page.getByRole('button', { name: 'Guardar mi plan' }).click();

  // Ritmo y final: en la web, el aviso es dentro de la app.
  await page.getByRole('radio', { name: /^Relajado/ }).click();
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.getByText(/En la versión web no hay notificaciones/)).toBeVisible();
  await page.getByRole('button', { name: 'Ir a Hoy' }).click();

  await expect(page.getByText('Tu plan: después de almorzar, en la cocina, a las 14:00.')).toBeVisible();
  await expect(page.getByText(/· 5 nuevos ·/)).toBeVisible(); // Relajado, y el acertado ya no es nuevo

  // La bienvenida no vuelve a salir.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Empezar sesión' })).toBeVisible();
  await expect(page).not.toHaveURL(/bienvenida/);
});

test('"empiezo de cero" sin plan: directo a la primera sesión con 10 nuevos', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sí, empiezo de cero' }).click();
  await page.getByRole('button', { name: 'Ahora no' }).click();
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.getByText(/Todo listo/)).toBeVisible();
  await page.getByRole('button', { name: 'Ir a Hoy' }).click();
  await expect(page.getByText('0 repasos · 10 nuevos · 4 para decir en voz alta')).toBeVisible();
});
