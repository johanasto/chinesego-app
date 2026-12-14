// T053 (RF-15): semanas constantes, día que cuenta, cambio de semana, N y reloj atrasado.
// Técnicas ISTQB: valores límite (1 repaso / 2 minutos, 79 % / 80 %, domingo 23:59:59)
// y partición de equivalencia (N = 1, 5, 7).
import { addDays, toLocalDate, type LocalDate } from '../../../shared';
import {
  addDelta,
  consistency,
  dayCounts,
  deltaForAnswer,
  effectiveStudyDate,
  heatmap,
  summarizeWeek,
  type DayActivity,
} from './weeks';

const d = (s: string) => s as LocalDate;
const studied = (date: string, reviews = 1, minutes = 3): DayActivity => ({ date: d(date), reviews, minutes, spokenSeconds: 0 });

// Semana del lunes 2026-12-07 al domingo 2026-12-13; la siguiente empieza el lunes 14.
const MON = '2026-12-07';
const weekOf = (count: number, monday = MON) => Array.from({ length: count }, (_, i) => studied(addDays(d(monday), i)));

describe('día que cuenta', () => {
  it.each([
    [1, 0, true], // 1 repaso basta
    [0, 2, true], // 2 minutos bastan
    [0, 1.99, false], // 1:59 no
    [0, 0, false],
  ])('%i repasos y %d minutos → %s', (reviews, minutes, expected) => {
    expect(dayCounts({ reviews, minutes })).toBe(expected);
  });
});

describe('cambio de semana', () => {
  it('domingo 23:59:59 es de una semana; lunes 00:00 de la siguiente', () => {
    const sunday = toLocalDate(new Date(2026, 11, 13, 23, 59, 59).getTime());
    const monday = toLocalDate(new Date(2026, 11, 14, 0, 0, 0).getTime());
    expect(summarizeWeek([studied(sunday)], d(MON), 5).daysStudied).toBe(1);
    expect(summarizeWeek([studied(monday)], d(MON), 5).daysStudied).toBe(0);
    expect(summarizeWeek([studied(monday)], d('2026-12-14'), 5).daysStudied).toBe(1);
  });

  it('un día sin actividad suficiente no suma', () => {
    expect(summarizeWeek([studied('2026-12-08', 0, 1)], d(MON), 5).daysStudied).toBe(0);
  });
});

describe('semana constante con N', () => {
  it.each([
    [1, 1, true],
    [1, 0, false],
    [5, 5, true],
    [5, 4, false],
    [7, 7, true],
    [7, 6, false],
  ])('N = %i con %i días → %s', (minDays, count, expected) => {
    expect(summarizeWeek(weekOf(count), d(MON), minDays).consistent).toBe(expected);
  });

  it('cuenta el total de semanas constantes sin restar las que no lo fueron', () => {
    const days = [...weekOf(5, '2026-11-23'), ...weekOf(3, '2026-11-30'), ...weekOf(5, MON)];
    const result = consistency(days, d('2026-12-14'), 5);
    expect(result.consistentWeeks).toBe(2);
    expect(result.thisWeek).toEqual({ weekStart: '2026-12-14', daysStudied: 0, consistent: false });
    expect(result.isNewWeek).toBe(true);
  });

  it('la semana en curso suma en cuanto llega a N', () => {
    const result = consistency(weekOf(5, '2026-12-14'), d('2026-12-18'), 5);
    expect(result.consistentWeeks).toBe(1);
    expect(result.isNewWeek).toBe(false);
  });

  it('sin días estudiados: 0 semanas y "nueva semana"', () => {
    expect(consistency([], d('2026-12-14'), 5)).toEqual({
      thisWeek: { weekStart: '2026-12-14', daysStudied: 0, consistent: false },
      consistentWeeks: 0,
      isNewWeek: true,
    });
  });
});

describe('reloj atrasado', () => {
  it('si el teléfono vuelve atrás, se usa la fecha más reciente conocida (sin días duplicados)', () => {
    expect(effectiveStudyDate(d('2026-12-10'), d('2026-12-14'))).toBe('2026-12-14');
  });
  it('con el reloj bien, la fecha es la del evento', () => {
    expect(effectiveStudyDate(d('2026-12-15'), d('2026-12-14'))).toBe('2026-12-15');
    expect(effectiveStudyDate(d('2026-12-15'), null)).toBe('2026-12-15');
  });
});

describe('actividad de una respuesta', () => {
  it('cada respuesta es un repaso y suma su tiempo, con tope de 2 minutos (app olvidada abierta)', () => {
    expect(deltaForAnswer({ elapsedMs: 30_000, spoken: false })).toEqual({ reviews: 1, minutes: 0.5, spokenSeconds: 0 });
    expect(deltaForAnswer({ elapsedMs: 3_600_000, spoken: false }).minutes).toBe(2);
  });
  it('las actividades de decirlo suman tiempo hablado, con tope de 45 s', () => {
    expect(deltaForAnswer({ elapsedMs: 20_000, spoken: true }).spokenSeconds).toBe(20);
    expect(deltaForAnswer({ elapsedMs: 90_000, spoken: true }).spokenSeconds).toBe(45);
  });
  it('un tiempo negativo (reloj movido) no resta', () => {
    expect(deltaForAnswer({ elapsedMs: -5_000, spoken: true })).toEqual({ reviews: 1, minutes: 0, spokenSeconds: 0 });
  });
  it('suma deltas sobre un día existente o nuevo', () => {
    const delta = { reviews: 1, minutes: 0.5, spokenSeconds: 10 };
    expect(addDelta(null, d('2026-12-14'), delta)).toEqual({ date: '2026-12-14', ...delta });
    expect(addDelta(studied('2026-12-14', 2, 1), d('2026-12-14'), delta)).toEqual({
      date: '2026-12-14',
      reviews: 3,
      minutes: 1.5,
      spokenSeconds: 10,
    });
  });
});

describe('mapa de calor', () => {
  it('columnas de lunes a domingo hasta hoy, con intensidad por minutos', () => {
    const days = [studied('2026-12-07', 1, 1), studied('2026-12-08', 1, 12), studied('2026-12-09', 1, 25), studied('2026-12-10', 0, 1)];
    const grid = heatmap(days, d('2026-12-10'), 2);
    expect(grid).toHaveLength(2);
    expect(grid[0]?.map((c) => c.date)[0]).toBe('2026-11-30');
    expect(grid[1]?.map((c) => [c.date, c.level])).toEqual([
      ['2026-12-07', 1],
      ['2026-12-08', 2],
      ['2026-12-09', 3],
      ['2026-12-10', 0], // 1 minuto y 0 repasos no cuenta
    ]);
  });
});
