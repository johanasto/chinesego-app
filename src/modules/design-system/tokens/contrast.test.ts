// RNF-10 y design-system.md: lista explícita de pares que deben cumplir el contraste.
import { colors, type ColorTokens, type ThemeName } from './colors';
import { contrastRatio } from './contrast';

const TEXT = 4.5;
const LARGE_TEXT_OR_GRAPHIC = 3;

type Pair = { fg: keyof ColorTokens; bg: keyof ColorTokens; min: number; why: string };

const textOn = (bg: keyof ColorTokens): Pair[] =>
  (['text', 'textSecondary', 'farolText', 'tone1', 'tone2', 'tone3', 'tone4', 'toneNeutral'] as const).map((fg) => ({
    fg,
    bg,
    min: TEXT,
    why: 'texto',
  }));

const pairs = (theme: ThemeName): Pair[] => [
  ...textOn('bg'),
  ...textOn('surfaceRaised'),
  { fg: 'onPrimary', bg: 'primary', min: TEXT, why: 'texto del botón principal' },
  { fg: 'onFarol', bg: 'farolFill', min: TEXT, why: 'texto sobre la burbuja farol' },
  { fg: 'onSeal', bg: 'seal', min: theme === 'claro' ? TEXT : LARGE_TEXT_OR_GRAPHIC, why: 'texto del sello (≥ 24 px en oscuro)' },
  { fg: 'borderStrong', bg: 'bg', min: LARGE_TEXT_OR_GRAPHIC, why: 'borde que informa' },
  { fg: 'borderStrong', bg: 'surfaceRaised', min: LARGE_TEXT_OR_GRAPHIC, why: 'borde que informa sobre tarjeta' },
  { fg: 'seal', bg: 'bg', min: LARGE_TEXT_OR_GRAPHIC, why: 'sello como gráfico' },
  { fg: 'seal', bg: 'surfaceRaised', min: LARGE_TEXT_OR_GRAPHIC, why: 'sello sobre tarjeta' },
  { fg: 'primary', bg: 'bg', min: LARGE_TEXT_OR_GRAPHIC, why: 'botón principal como gráfico' },
  // En claro la burbuja farol no llega a 3:1 sobre el fondo: el diseño exige borde fuerte.
  theme === 'claro'
    ? { fg: 'borderStrong', bg: 'bg', min: LARGE_TEXT_OR_GRAPHIC, why: 'borde de la burbuja farol' }
    : { fg: 'farolFill', bg: 'bg', min: LARGE_TEXT_OR_GRAPHIC, why: 'burbuja farol' },
];

describe.each(['claro', 'oscuro'] as const)('contraste · tema %s', (theme) => {
  it.each(pairs(theme))('$fg sobre $bg ≥ $min ($why)', ({ fg, bg, min }) => {
    expect(contrastRatio(colors[theme][fg], colors[theme][bg])).toBeGreaterThanOrEqual(min);
  });
});

describe('colores de tono', () => {
  it.each(['claro', 'oscuro'] as const)('son distintos entre sí y no se reutilizan en otros tokens (%s)', (theme) => {
    const t = colors[theme];
    const tones = [t.tone1, t.tone2, t.tone3, t.tone4];
    expect(new Set(tones).size).toBe(4);
    const others = [t.bg, t.surfaceRaised, t.primary, t.seal, t.farolFill, t.farolText, t.borderStrong];
    tones.forEach((tone) => expect(others).not.toContain(tone));
  });
});

describe('contrastRatio', () => {
  it('blanco sobre negro es 21 y un color consigo mismo es 1', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 5);
    expect(contrastRatio('#6F7C78', '#6F7C78')).toBe(1);
  });
  it('rechaza colores mal escritos', () => {
    expect(() => contrastRatio('#FFF', '#000000')).toThrow();
  });
});
