import { parseLocalDate, type LocalDate } from '../../../shared';
import { estimateFinishDate, ITEMS_TO_FINISH, PACES, sessionCapSeconds, type Pace } from './pace';

const today = (parseLocalDate('2026-12-14') as { ok: true; value: LocalDate }).value; // lunes
const est = (pace: Pace, daysPerWeek: number, totalItems: number, seenItems = 0) =>
  estimateFinishDate({ today, pace, daysPerWeek, totalItems, seenItems });

describe('Pace (RF-02)', () => {
  it('nuevos por día y minutos de cada ritmo', () => {
    expect([PACES.relajado.newPerDay, PACES.estandar.newPerDay, PACES.intensivo.newPerDay]).toEqual([5, 10, 20]);
    expect(sessionCapSeconds(PACES.estandar)).toBe(30 * 60 * 1.2);
  });

  it('los totales son acumulados y crecientes (HSK 1 ≈ 400, HSK 4 ≈ 2.700)', () => {
    expect(ITEMS_TO_FINISH).toEqual({ 1: 400, 2: 720, 3: 1420, 4: 2700 });
  });
});

describe('estimateFinishDate', () => {
  // HSK 1 (400 ítems) estudiando todos los días.
  it.each([
    ['relajado', 80, '2027-03-03'],
    ['estandar', 40, '2027-01-22'],
    ['intensivo', 20, '2027-01-02'],
  ] as const)('HSK 1 a ritmo %s, 7 días/semana: %d días → %s', (name, days, date) => {
    expect(est(PACES[name], 7, ITEMS_TO_FINISH[1])).toEqual({ kind: 'date', date, studyDays: days, remaining: 400 });
  });

  it('HSK 4 a ritmo estándar, 5 días/semana: 270 días de estudio, 54 semanas', () => {
    const r = est(PACES.estandar, 5, ITEMS_TO_FINISH[4]);
    expect(r).toMatchObject({ kind: 'date', studyDays: 270 });
    // 53 semanas completas (371 días) + 5 días → día 376 contando hoy.
    expect(r.kind === 'date' && r.date).toBe('2027-12-24');
  });

  it('un solo día de estudio termina hoy', () => {
    expect(est(PACES.estandar, 5, 10)).toMatchObject({ date: '2026-12-14', studyDays: 1 });
  });

  // Valores límite de días por semana: 1 y 7, y fuera de rango se acota.
  it.each([
    [1, '2027-01-04'], // 4 días de estudio, uno por semana: hoy + 3 semanas
    [7, '2026-12-17'],
    [0, '2027-01-04'],
    [9, '2026-12-17'],
  ])('%d días/semana con 4 días de estudio → %s', (perWeek, date) => {
    expect(est(PACES.estandar, perWeek, 40)).toMatchObject({ date, studyDays: 4 });
  });

  it('las semanas completas no añaden días de más (5 días en semana de 5 → 5 días)', () => {
    expect(est(PACES.estandar, 5, 50)).toMatchObject({ date: '2026-12-18', studyDays: 5 });
    expect(est(PACES.estandar, 5, 60)).toMatchObject({ date: '2026-12-21', studyDays: 6 });
  });

  it('los ítems ya vistos acercan la fecha; con todo visto, terminado', () => {
    expect(est(PACES.estandar, 7, 400, 390)).toMatchObject({ remaining: 10, studyDays: 1 });
    expect(est(PACES.estandar, 7, 400, 400)).toEqual({ kind: 'done' });
    expect(est(PACES.estandar, 7, 400, 999)).toEqual({ kind: 'done' });
    expect(est(PACES.estandar, 7, 400, -5)).toMatchObject({ remaining: 400 });
  });

  it('un ritmo más rápido nunca da una fecha más tardía', () => {
    for (const perWeek of [1, 3, 5, 7]) {
      const dates = (['relajado', 'estandar', 'intensivo'] as const).map((p) => {
        const r = est(PACES[p], perWeek, ITEMS_TO_FINISH[4]);
        return r.kind === 'date' ? r.date : '';
      });
      expect([...dates].sort().reverse()).toEqual(dates);
    }
  });
});
