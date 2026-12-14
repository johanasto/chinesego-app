// T054 (RF-14): sellos de unidad. upcoming → in_progress → stamped al 80 % de ítems
// recordados en un repaso posterior al aprendizaje. Valores límite: 79 % no, 80 % sí.
import { asInstant, asItemId, asUnitId, type ItemId, type LocalDate } from '../../../shared';
import { applyAnswer, evaluateSeal, visualProgress, type ItemProgress, type Seal } from './seals';

const at = (n: number) => asInstant(n);
const day = (n: number) => `2026-12-${String(n).padStart(2, '0')}` as LocalDate;
const ids = (n: number) => Array.from({ length: n }, (_, i) => asItemId(`i${i}`));
const unit = (size: number) => ({ id: asUnitId('hsk1-u01'), itemIds: ids(size) });

/** `learned` ítems aprendidos, de los cuales `recalled` recordados después. */
const progressOf = (size: number, learned: number, recalled: number) => {
  const map = new Map<ItemId, ItemProgress>();
  ids(size)
    .slice(0, learned)
    .forEach((id, i) => {
      let p = applyAnswer(null, { itemId: id, remembered: true, date: day(1) });
      if (i < recalled) p = applyAnswer(p, { itemId: id, remembered: true, date: day(2) });
      map.set(id, p);
    });
  return map;
};

describe('progreso de un ítem', () => {
  const id = asItemId('c001');
  it('la primera respuesta es el aprendizaje, aunque se acierte: no cuenta como recordado', () => {
    expect(applyAnswer(null, { itemId: id, remembered: true, date: day(1) })).toEqual({ itemId: id, learnedOn: '2026-12-01', recalled: false });
  });
  it('un repaso posterior acertado lo marca recordado; fallarlo después lo desmarca', () => {
    const learned = applyAnswer(null, { itemId: id, remembered: false, date: day(1) });
    const recalled = applyAnswer(learned, { itemId: id, remembered: true, date: day(2) });
    expect(recalled.recalled).toBe(true);
    expect(applyAnswer(recalled, { itemId: id, remembered: false, date: day(3) }).recalled).toBe(false);
  });
  it('practicarlo el mismo día del aprendizaje (p. ej. decirlo en la misma sesión) no cuenta', () => {
    const learned = applyAnswer(null, { itemId: id, remembered: true, date: day(5) });
    expect(applyAnswer(learned, { itemId: id, remembered: true, date: day(5) }).recalled).toBe(false);
  });
});

describe('transiciones del sello', () => {
  it('sin ítems aprendidos: upcoming', () => {
    expect(evaluateSeal(null, unit(10), new Map(), at(9))).toEqual({ unitId: 'hsk1-u01', status: 'upcoming', progress: 0, stampedAt: null });
  });

  it('con el primer ítem aprendido: in_progress', () => {
    expect(evaluateSeal(null, unit(10), progressOf(10, 1, 0), at(9)).status).toBe('in_progress');
  });

  it.each([
    [100, 79, 'in_progress'],
    [100, 80, 'stamped'],
    [10, 7, 'in_progress'],
    [10, 8, 'stamped'],
    [12, 9, 'in_progress'],
    [12, 10, 'stamped'],
  ] as const)('unidad de %i con %i recordados → %s', (size, recalled, status) => {
    const seal = evaluateSeal(null, unit(size), progressOf(size, size, recalled), at(9));
    expect(seal.status).toBe(status);
    expect(seal.progress).toBeCloseTo(recalled / size);
    expect(seal.stampedAt).toBe(status === 'stamped' ? 9 : null);
  });

  it('un sello estampado se queda estampado aunque luego se olvide algo', () => {
    const stamped = evaluateSeal(null, unit(10), progressOf(10, 10, 8), at(9));
    const later = evaluateSeal(stamped, unit(10), progressOf(10, 10, 2), at(20));
    expect(later).toEqual(stamped);
  });
});

describe('primer sello a medio estampar (solo visual)', () => {
  const seal = (status: Seal['status'], progress: number): Seal => ({ unitId: asUnitId('u'), status, progress, stampedAt: null });
  it('el primero se ve al 50 % aunque vaya por debajo, pero no se estampa por eso', () => {
    expect(visualProgress(seal('upcoming', 0), true)).toBe(0.5);
    expect(visualProgress(seal('in_progress', 0.3), true)).toBe(0.5);
    expect(visualProgress(seal('in_progress', 0.7), true)).toBe(0.7);
  });
  it('los demás muestran su progreso real; un estampado se ve completo', () => {
    expect(visualProgress(seal('in_progress', 0.3), false)).toBe(0.3);
    expect(visualProgress(seal('stamped', 0.8), false)).toBe(1);
  });
});
