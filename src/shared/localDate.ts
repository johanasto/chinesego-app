// Fechas locales `YYYY-MM-DD`. El calendario se calcula en UTC a partir de la fecha
// local para que los cambios de horario nunca muevan un día.
import type { Instant, LocalDate } from './brand';
import { err, ok, type Result } from './result';

const PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

const fromParts = (year: number, month: number, day: number) =>
  `${pad(year, 4)}-${pad(month)}-${pad(day)}` as LocalDate;

/** Día del calendario local en el que cae un instante. */
export const toLocalDate = (instant: Instant | number): LocalDate => {
  const date = new Date(instant);
  return fromParts(date.getFullYear(), date.getMonth() + 1, date.getDate());
};

export const parseLocalDate = (value: string): Result<LocalDate, 'invalid_date'> => {
  const match = PATTERN.exec(value);
  if (!match) return err('invalid_date');
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const utc = new Date(Date.UTC(year, month - 1, day));
  const valid = utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
  return valid ? ok(value as LocalDate) : err('invalid_date');
};

const toUtcMs = (date: LocalDate): number => {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  return Date.UTC(year, month - 1, day);
};

const fromUtcMs = (ms: number): LocalDate => {
  const date = new Date(ms);
  return fromParts(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
};

export const addDays = (date: LocalDate, days: number): LocalDate => fromUtcMs(toUtcMs(date) + days * DAY_MS);

/** Días de `from` a `to` (negativo si `to` es anterior). */
export const daysBetween = (from: LocalDate, to: LocalDate): number =>
  Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS);

/** 1 = lunes … 7 = domingo. */
export const isoWeekday = (date: LocalDate): number => {
  const day = new Date(toUtcMs(date)).getUTCDay();
  return day === 0 ? 7 : day;
};

/** Lunes de la semana a la que pertenece la fecha (RF-15). */
export const weekStart = (date: LocalDate): LocalDate => addDays(date, 1 - isoWeekday(date));
