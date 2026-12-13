import * as fc from 'fast-check';

import {
  addDays,
  daysBetween,
  isoWeekday,
  parseLocalDate,
  toLocalDate,
  weekStart,
} from './localDate';

// Las fechas se construyen con la hora local, como en el teléfono.
const at = (y: number, m: number, d: number, h = 0, min = 0, s = 0) => new Date(y, m - 1, d, h, min, s).getTime();

describe('LocalDate', () => {
  it('usa la fecha local del teléfono', () => {
    expect(toLocalDate(at(2026, 12, 13, 23, 59, 59))).toBe('2026-12-13');
    expect(toLocalDate(at(2026, 12, 14, 0, 0, 0))).toBe('2026-12-14');
  });

  it('valida el formato al leer', () => {
    expect(parseLocalDate('2026-12-13').ok).toBe(true);
    expect(parseLocalDate('2026-13-01').ok).toBe(false);
    expect(parseLocalDate('2026-02-30').ok).toBe(false);
    expect(parseLocalDate('13/12/2026').ok).toBe(false);
  });

  it('el lunes es el día 1 y el domingo el 7 (semana ISO)', () => {
    expect(isoWeekday(toLocalDate(at(2026, 12, 14)))).toBe(1); // lunes
    expect(isoWeekday(toLocalDate(at(2026, 12, 13)))).toBe(7); // domingo
  });

  // Valores límite del cambio de semana (docs/estrategia-pruebas.md §6).
  it('domingo 23:59:59 pertenece a la semana anterior; lunes 00:00 abre la nueva', () => {
    const sunday = toLocalDate(at(2026, 12, 13, 23, 59, 59));
    const monday = toLocalDate(at(2026, 12, 14, 0, 0, 0));
    expect(weekStart(sunday)).toBe('2026-12-07');
    expect(weekStart(monday)).toBe('2026-12-14');
  });

  it('suma días cruzando meses y años', () => {
    const date = toLocalDate(at(2026, 12, 31));
    expect(addDays(date, 1)).toBe('2027-01-01');
    expect(addDays(date, -31)).toBe('2026-11-30');
  });

  it('propiedad: sumar n días y medir la distancia devuelve n', () => {
    fc.assert(
      fc.property(fc.integer({ min: -800, max: 800 }), (n) => {
        const base = toLocalDate(at(2026, 3, 29)); // incluye un cambio de horario en otros países
        expect(daysBetween(base, addDays(base, n))).toBe(n);
      }),
    );
  });

  it('propiedad: el inicio de semana siempre es lunes y está a 0–6 días', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3000 }), (n) => {
        const date = addDays(toLocalDate(at(2025, 1, 1)), n);
        const start = weekStart(date);
        expect(isoWeekday(start)).toBe(1);
        const distance = daysBetween(start, date);
        expect(distance).toBeGreaterThanOrEqual(0);
        expect(distance).toBeLessThanOrEqual(6);
      }),
    );
  });
});
