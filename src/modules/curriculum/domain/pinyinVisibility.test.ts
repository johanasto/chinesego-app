import { FADE_AFTER_SUCCESSES, pinyinVisibility } from './pinyinVisibility';

// Partición de equivalencia por modo y valores límite 2/3/4 del umbral (T037).
describe('pinyinVisibility', () => {
  it('el umbral es 3 aciertos', () => expect(FADE_AFTER_SUCCESSES).toBe(3));

  it.each([0, 2, 3, 50])('"siempre" lo muestra con %d aciertos', (n) => expect(pinyinVisibility('siempre', n)).toBe(true));
  it.each([0, 2, 3, 50])('"nunca" lo oculta con %d aciertos', (n) => expect(pinyinVisibility('nunca', n)).toBe(false));

  it.each([
    [0, true],
    [2, true],
    [3, false],
    [4, false],
  ])('"desvanecido" con %d aciertos → visible: %p', (n, visible) => expect(pinyinVisibility('desvanecido', n)).toBe(visible));

  it('"desvanecido" con un dato raro (NaN) lo muestra: mejor de más que de menos', () => {
    expect(pinyinVisibility('desvanecido', Number.NaN)).toBe(true);
  });
});
