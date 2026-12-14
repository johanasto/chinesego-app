// Ritmos del estudiante (data-model.md §2, RF-02).
import { addDays, type LocalDate } from '../../../shared';

export type PaceName = 'relajado' | 'estandar' | 'intensivo';

export type Pace = {
  readonly name: PaceName;
  readonly newPerDay: number;
  readonly minMinutes: number;
  readonly maxMinutes: number;
};

export const PACES: Readonly<Record<PaceName, Pace>> = {
  relajado: { name: 'relajado', newPerDay: 5, minMinutes: 10, maxMinutes: 15 },
  estandar: { name: 'estandar', newPerDay: 10, minMinutes: 20, maxMinutes: 30 },
  intensivo: { name: 'intensivo', newPerDay: 20, minMinutes: 45, maxMinutes: 60 },
};

/** RF-06.1: la sesión no supera en más de un 20 % el máximo del ritmo. */
export const SESSION_OVERRUN = 1.2;
export const sessionCapSeconds = (pace: Pace): number => pace.maxMinutes * 60 * SESSION_OVERRUN;

/**
 * Ítems acumulados para terminar cada nivel (palabras del temario + chunks):
 * HSK1 300+100, HSK2 500+220, HSK3 1000+420, HSK4 2000+700 (spec-input, RF-03.1).
 * Se sustituirán por el recuento real de los paquetes cuando existan.
 */
export const ITEMS_TO_FINISH: Readonly<Record<1 | 2 | 3 | 4, number>> = { 1: 400, 2: 720, 3: 1420, 4: 2700 };

export type FinishEstimate =
  | { readonly kind: 'done' }
  | { readonly kind: 'date'; readonly date: LocalDate; readonly studyDays: number; readonly remaining: number };

/**
 * Fecha estimada para terminar un nivel (RF-02), de forma honesta y sencilla:
 * - solo cuentan los ítems nuevos que faltan, a `newPerDay` por día de estudio;
 * - se estudian `daysPerWeek` días a la semana (el mínimo que el estudiante se propuso);
 * - hoy cuenta como el primer día. No promete más: los repasos pueden frenar los nuevos.
 */
export const estimateFinishDate = (input: {
  readonly today: LocalDate;
  readonly pace: Pace;
  readonly daysPerWeek: number;
  readonly totalItems: number;
  readonly seenItems: number;
}): FinishEstimate => {
  const remaining = Math.max(0, input.totalItems - Math.max(0, input.seenItems));
  if (remaining === 0) return { kind: 'done' };
  const perWeek = Math.min(7, Math.max(1, Math.floor(input.daysPerWeek)));
  const studyDays = Math.ceil(remaining / input.pace.newPerDay);
  // Días de calendario: semanas completas + los días que sobran de la última.
  const fullWeeks = Math.floor((studyDays - 1) / perWeek);
  const lastWeekDays = studyDays - fullWeeks * perWeek;
  const calendarDays = fullWeeks * 7 + lastWeekDays;
  return { kind: 'date', date: addDays(input.today, calendarDays - 1), studyDays, remaining };
};
