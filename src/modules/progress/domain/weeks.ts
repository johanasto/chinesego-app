// Constancia semanal (RF-15). Semanas de lunes a domingo en la hora local del teléfono.
// Nunca se cuenta "lo perdido": solo semanas constantes acumuladas y la semana en curso.
import { addDays, weekStart, type LocalDate } from '../../../shared';

/** Lo que se estudió un día (data-model §5, StudyDay, sin el learnerId). */
export type DayActivity = {
  readonly date: LocalDate;
  readonly reviews: number;
  readonly minutes: number;
  readonly spokenSeconds: number;
};
export type ActivityDelta = Omit<DayActivity, 'date'>;

export type WeekSummary = { readonly weekStart: LocalDate; readonly daysStudied: number; readonly consistent: boolean };

export type Consistency = {
  readonly thisWeek: WeekSummary;
  readonly consistentWeeks: number;
  /** La semana en curso aún no tiene días estudiados: se dice "Nueva semana", sin culpa. */
  readonly isNewWeek: boolean;
};

export const MIN_MINUTES_PER_DAY = 2;
/** Tope por respuesta: si la app se queda abierta, no se inflan los minutos. */
const MAX_MINUTES_PER_ANSWER = 2;
/** Tope por actividad de decirlo (tiempo estimado de la actividad, bitácora Fase 3). */
const MAX_SPOKEN_SECONDS_PER_ANSWER = 45;

/** Un día cuenta con ≥ 1 repaso o ≥ 2 minutos. */
export const dayCounts = (day: Pick<DayActivity, 'reviews' | 'minutes'>): boolean =>
  day.reviews >= 1 || day.minutes >= MIN_MINUTES_PER_DAY;

export const summarizeWeek = (days: readonly DayActivity[], monday: LocalDate, minDays: number): WeekSummary => {
  const sunday = addDays(monday, 6);
  const daysStudied = new Set(days.filter((day) => day.date >= monday && day.date <= sunday && dayCounts(day)).map((day) => day.date)).size;
  return { weekStart: monday, daysStudied, consistent: daysStudied >= minDays };
};

export const consistency = (days: readonly DayActivity[], today: LocalDate, minDays: number): Consistency => {
  const thisMonday = weekStart(today);
  const mondays = new Set(days.filter(dayCounts).map((day) => weekStart(day.date)));
  const consistentWeeks = [...mondays].filter((monday) => monday <= thisMonday && summarizeWeek(days, monday, minDays).consistent).length;
  const thisWeek = summarizeWeek(days, thisMonday, minDays);
  return { thisWeek, consistentWeeks, isNewWeek: thisWeek.daysStudied === 0 };
};

/**
 * Caso límite "atraso la hora del teléfono": se usa la fecha más reciente conocida, así
 * nunca se escribe en un día pasado ni se duplica uno.
 */
export const effectiveStudyDate = (date: LocalDate, latestKnown: LocalDate | null): LocalDate =>
  latestKnown !== null && latestKnown > date ? latestKnown : date;

/** Lo que suma una respuesta. `spoken`: actividad de decirlo en voz alta (RF-10, minutos hablados). */
export const deltaForAnswer = ({ elapsedMs, spoken }: { elapsedMs: number; spoken: boolean }): ActivityDelta => {
  const seconds = Math.max(0, elapsedMs) / 1000;
  return {
    reviews: 1,
    minutes: Math.min(seconds / 60, MAX_MINUTES_PER_ANSWER),
    spokenSeconds: spoken ? Math.min(seconds, MAX_SPOKEN_SECONDS_PER_ANSWER) : 0,
  };
};

export const addDelta = (day: DayActivity | null, date: LocalDate, delta: ActivityDelta): DayActivity => ({
  date,
  reviews: (day?.reviews ?? 0) + delta.reviews,
  minutes: (day?.minutes ?? 0) + delta.minutes,
  spokenSeconds: (day?.spokenSeconds ?? 0) + delta.spokenSeconds,
});

export type HeatLevel = 0 | 1 | 2 | 3;
export type HeatCell = { readonly date: LocalDate; readonly level: HeatLevel };

const levelOf = (day: DayActivity | undefined): HeatLevel => {
  if (!day || !dayCounts(day)) return 0;
  if (day.minutes >= 20) return 3;
  if (day.minutes >= 10) return 2;
  return 1;
};

/** Mapa de calor: `weeks` columnas (lunes → domingo), la última es la semana de hoy y acaba hoy. */
export const heatmap = (days: readonly DayActivity[], today: LocalDate, weeks = 53): HeatCell[][] => {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const firstMonday = addDays(weekStart(today), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => addDays(firstMonday, 7 * w + i))
      .filter((date) => date <= today)
      .map((date) => ({ date, level: levelOf(byDate.get(date)) })),
  );
};
