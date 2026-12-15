// Pruebas de sistema de accesibilidad (T079; RNF-10, RNF-13, SC-005).
// Recorre todas las pantallas (bienvenida, Hoy, sesión, fin, ficha, progreso, ajustes,
// créditos) y en cada una comprueba con axe que no hay fallos graves ni críticos
// (contraste, etiquetas, roles). Cada proyecto de Playwright repite el recorrido en tema
// claro y oscuro. Se hace en tres condiciones:
//   1. normal: además, todo control mide ≥ 48 × 48 px (RNF-13);
//   2. con "reducir movimiento" del sistema;
//   3. con letra al 200 %: en la web equivale al zoom del navegador al 200 %, es decir,
//      la mitad de ancho y alto en píxeles CSS. Ningún texto debe quedar cortado ni la
//      página debe desbordarse a lo ancho.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { answerOne, skipWelcome } from './support';

type Check = (page: Page, screen: string) => Promise<void>;

const axeClean: Check = async (page, screen) => {
  const serious = (await new AxeBuilder({ page }).analyze()).violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
  expect(serious, `axe en ${screen}`).toEqual([]);
};

/** Botones, enlaces, radios e interruptores visibles que miden menos de 48 × 48 px. */
const smallTargets = (page: Page) =>
  page.evaluate(() => {
    const sel = 'button, a[href], [role="button"], [role="radio"], [role="switch"], [role="checkbox"], [role="link"], input, select, textarea';
    return [...document.querySelectorAll<HTMLElement>(sel)]
      .filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"]'))
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 47.5 || r.height < 47.5))
      .map(({ el, r }) => `${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30)} (${Math.round(r.width)}×${Math.round(r.height)})`);
  });

const targetsOk: Check = async (page, screen) => {
  expect(await smallTargets(page), `objetivos de toque en ${screen}`).toEqual([]);
};

/** Textos cortados (desbordan su caja con overflow oculto) y desborde horizontal de la página. */
const clipped = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const doc = document.scrollingElement ?? document.documentElement;
    if (doc.scrollWidth > window.innerWidth + 1) out.push(`la página se desborda a lo ancho (${doc.scrollWidth} > ${window.innerWidth})`);
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (!el.offsetParent || !el.textContent?.trim()) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (!own) continue;
      const s = getComputedStyle(el);
      const hidesX = s.overflowX === 'hidden' || s.overflowX === 'clip' || s.textOverflow === 'ellipsis';
      const hidesY = s.overflowY === 'hidden' || s.overflowY === 'clip';
      if ((hidesX && el.scrollWidth > el.clientWidth + 1) || (hidesY && el.scrollHeight > el.clientHeight + 1)) {
        out.push(`texto cortado: "${el.textContent.trim().slice(0, 40)}"`);
      }
    }
    return out;
  });

const notClipped: Check = async (page, screen) => {
  expect(await clipped(page), `letra al 200 % en ${screen}`).toEqual([]);
};

/** Recorre las 8 pantallas y aplica las comprobaciones en cada una. */
const tour = async (page: Page, checks: Check[]) => {
  const run = async (screen: string) => {
    for (const check of checks) await check(page, screen);
  };

  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Sí, empiezo de cero' })).toBeVisible();
  await run('bienvenida');

  await skipWelcome(page);
  await run('Hoy');

  await page.getByRole('button', { name: 'Empezar sesión' }).click();
  await expect(page.getByText(/^1 de \d+$/)).toBeVisible();
  await run('sesión');
  // También la actividad ya respondida (con la corrección a la vista).
  const reveal = page.getByRole('button', { name: /Mostrar lectura|Ya lo dije: ver respuesta/ });
  if (await reveal.isVisible()) await reveal.click();
  else await page.getByRole('radiogroup').getByRole('button').first().click();
  await run('sesión, tras responder');

  await page.goto('/');
  await page.getByRole('button', { name: /Empezar sesión|Continuar sesión/ }).click();
  while (!page.url().endsWith('/sesion/fin')) await answerOne(page);
  await expect(page.getByRole('heading', { name: '¡Sesión completada!' })).toBeVisible();
  await run('fin de sesión');

  await page.goto('/item/w146');
  await expect(page.getByText('你').first()).toBeVisible();
  await run('ficha');

  await page.goto('/progreso');
  await expect(page.getByRole('heading').first()).toBeVisible();
  await run('progreso');

  await page.goto('/ajustes');
  await expect(page.getByRole('radio', { name: /^Claro/ })).toBeVisible();
  await run('ajustes');

  await page.goto('/ajustes/creditos');
  await expect(page.getByRole('heading').first()).toBeVisible();
  await run('créditos');
};

test.describe('accesibilidad en todas las pantallas', () => {
  test.describe.configure({ timeout: 120_000 });

  test('normal: sin fallos de axe y objetivos de toque ≥ 48 px', async ({ page }) => {
    await tour(page, [axeClean, targetsOk]);
  });

  test('con reducir movimiento: sin fallos de axe', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await tour(page, [axeClean]);
  });

  test('letra al 200 %: sin fallos de axe ni textos cortados', async ({ page }) => {
    const { width, height } = page.viewportSize() ?? { width: 412, height: 915 };
    await page.setViewportSize({ width: Math.round(width / 2), height: Math.round(height / 2) });
    await tour(page, [axeClean, notClipped]);
  });
});
