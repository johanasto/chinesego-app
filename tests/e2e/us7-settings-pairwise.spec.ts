// Prueba de sistema de la US7 (T063): combinaciones de ajustes por pares. Los 9 casos cubren
// cada pareja de valores de tema × pinyin × reducir movimiento × sonidos × vibración × jerga
// (calculado con un generador voraz; 3·3·3·2·2·2 = 216 combinaciones completas).
// En cada caso: se eligen los valores en Ajustes, el tema cambia al momento, todo sigue
// elegido tras recargar, el pinyin de la ficha obedece y la sesión funciona.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { colors } from '../../src/modules/design-system/tokens/colors';
import { answerOne, skipWelcome } from './support';

type Theme = 'Claro' | 'Oscuro' | 'Automático';
type Pinyin = 'Siempre' | 'Se va quitando' | 'Nunca';
type Motion = 'Como el sistema' | 'Sí, reducir' | 'No';
type Case = { theme: Theme; pinyin: Pinyin; motion: Motion; sounds: boolean; haptics: boolean; slang: boolean };

const T: Theme[] = ['Claro', 'Oscuro', 'Automático'];
const P: Pinyin[] = ['Siempre', 'Se va quitando', 'Nunca'];
const M: Motion[] = ['Como el sistema', 'Sí, reducir', 'No'];
const ROWS = [
  [1, 2, 1, 1, 0, 0],
  [0, 1, 0, 0, 0, 1],
  [2, 0, 2, 0, 1, 0],
  [0, 2, 2, 1, 1, 1],
  [2, 1, 1, 1, 1, 1],
  [1, 0, 0, 1, 1, 1],
  [0, 0, 1, 0, 0, 0],
  [2, 2, 0, 0, 0, 0],
  [1, 1, 2, 0, 0, 0],
] as const;
// En los interruptores, 0 = Sí (el valor por defecto) y 1 = No.
const CASES: Case[] = ROWS.map(([t, p, m, s, h, j]) => ({ theme: T[t]!, pinyin: P[p]!, motion: M[m]!, sounds: s === 0, haptics: h === 0, slang: j === 0 }));

// Color del texto de cada tema, como lo da el navegador ("rgb(r, g, b)").
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
const TEXT = { claro: rgb(colors.claro.text), oscuro: rgb(colors.oscuro.text) } as const;

const radio = (page: Page, label: string) => page.getByRole('radio', { name: new RegExp(`^${label}(:[^,]*)?(, elegido)?$`) });
const chosen = (page: Page, label: string) => page.getByRole('radio', { name: new RegExp(`^${label}(:[^,]*)?, elegido$`) });

const setSwitch = async (page: Page, name: string, value: boolean) => {
  const toggle = page.getByRole('switch', { name, exact: true });
  if ((await toggle.getAttribute('aria-checked')) !== String(value)) await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', String(value));
};

const expectChosen = async (page: Page, c: Case) => {
  const motionGroup = page.getByRole('radiogroup', { name: 'Reducir movimiento' });
  await expect(chosen(page, c.theme)).toBeVisible();
  await expect(chosen(page, c.pinyin)).toBeVisible();
  await expect(motionGroup.getByRole('radio', { name: new RegExp(`^${c.motion}, elegido$`) })).toBeVisible();
  for (const [name, value] of [['Sonidos', c.sounds], ['Vibración', c.haptics], ['Jerga de internet', c.slang]] as const) {
    await expect(page.getByRole('switch', { name, exact: true })).toHaveAttribute('aria-checked', String(value));
  }
};

for (const [index, c] of CASES.entries()) {
  test(`caso ${index + 1}: ${c.theme} · pinyin ${c.pinyin} · movimiento ${c.motion} · sonidos ${c.sounds ? 'sí' : 'no'} · vibración ${c.haptics ? 'sí' : 'no'} · jerga ${c.slang ? 'sí' : 'no'}`, async ({ page }, info) => {
    const system = info.project.use.colorScheme === 'dark' ? 'oscuro' : 'claro';
    const expectedText = TEXT[c.theme === 'Claro' ? 'claro' : c.theme === 'Oscuro' ? 'oscuro' : system];

    await skipWelcome(page);
    await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
    const heading = page.getByRole('heading', { name: 'Ajustes', exact: true });
    await expect(heading).toBeVisible();

    await radio(page, c.theme).click();
    await expect(heading).toHaveCSS('color', expectedText); // al instante, sin recargar (RF-16)
    await radio(page, c.pinyin).click();
    await page.getByRole('radiogroup', { name: 'Reducir movimiento' }).getByRole('radio', { name: new RegExp(`^${c.motion}(, elegido)?$`) }).click();
    await setSwitch(page, 'Sonidos', c.sounds);
    await setSwitch(page, 'Vibración', c.haptics);
    await setSwitch(page, 'Jerga de internet', c.slang);
    await expectChosen(page, c);
    const violations = (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(violations).toEqual([]);

    await page.reload(); // se recuerda (RF-16, RF-11)
    await expect(heading).toHaveCSS('color', expectedText);
    await expectChosen(page, c);

    // Ficha de un ítem aún no acertado: "Se va quitando" todavía lo muestra; "Nunca" lo oculta.
    await page.goto('/item/c001');
    const label = c.pinyin === 'Nunca' ? '没事儿' : '没事儿, se dice méi shìr';
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();

    await page.goto('/');
    await page.getByRole('button', { name: 'Empezar sesión' }).click();
    await answerOne(page);
  });
}

test('créditos y licencias: contenido, sonidos, letras, bibliotecas y aviso de voz (RF-03.3)', async ({ page }) => {
  await skipWelcome(page);
  await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
  await page.getByRole('button', { name: 'Créditos y licencias' }).click();
  await expect(page.getByRole('heading', { name: 'Créditos y licencias' })).toBeVisible();
  await expect(page.getByText(/semilla del autor: \d+ frases, licencia CC BY-SA 4\.0/)).toBeVisible();
  await expect(page.getByText(/Licencia CC0 1\.0/)).toBeVisible();
  await expect(page.getByText(/voz sintética/)).toBeVisible();
  await expect(page.getByText(/^expo-router [\d.]+ · MIT$/)).toBeVisible();
  const violations = (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(violations).toEqual([]);
});
