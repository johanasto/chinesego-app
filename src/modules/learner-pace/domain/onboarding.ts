// Reglas de la bienvenida (US4, RF-01, RF-18, RF-18.1). Funciones puras.

/** RF-01: la prueba de nivel tiene 30 ítems de HSK 1. */
export const PLACEMENT_SIZE = 30;

/**
 * Elige los ítems de la prueba repartidos a lo largo del orden de estudio (del principio
 * al final de HSK 1), para medir de verdad hasta dónde llega el estudiante.
 */
export const pickPlacementItems = <T>(itemsInStudyOrder: readonly T[], size: number = PLACEMENT_SIZE): T[] => {
  const n = itemsInStudyOrder.length;
  if (n <= size) return [...itemsInStudyOrder];
  return Array.from({ length: size }, (_, i) => itemsInStudyOrder[Math.floor((i * n) / size)] as T);
};

export type PlacementAnswer<Id> = { readonly itemId: Id; readonly correct: boolean };

/** Los acertados se marcan como vistos; los fallados y los "no lo sé" siguen como nuevos. */
export const placementOutcome = <Id>(answers: readonly PlacementAnswer<Id>[]) => {
  const known = [...new Set(answers.filter((a) => a.correct).map((a) => a.itemId))];
  return { known, total: answers.length, correct: known.length };
};

// --- Plan "después de ___, en ___" (RF-18) ---

export type StudyPlan = { readonly cue: string; readonly place: string; readonly time: string };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_PLAN_TEXT = 60;

export type PlanError = 'missing_cue' | 'missing_place' | 'invalid_time' | 'too_long';

export const validatePlan = (plan: StudyPlan): PlanError | null => {
  const cue = plan.cue.trim();
  const place = plan.place.trim();
  if (!cue) return 'missing_cue';
  if (!place) return 'missing_place';
  if (cue.length > MAX_PLAN_TEXT || place.length > MAX_PLAN_TEXT) return 'too_long';
  if (!TIME.test(plan.time.trim())) return 'invalid_time';
  return null;
};

/** "7:5" o "7:05" → "07:05"; lo que no sea una hora válida se devuelve tal cual. */
export const normalizeTime = (value: string): string => {
  const match = /^\s*(\d{1,2})[:.h](\d{1,2})\s*$/.exec(value);
  if (!match) return value.trim();
  const [, h = '', m = ''] = match;
  const candidate = `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
  return TIME.test(candidate) ? candidate : value.trim();
};

/** Texto del recordatorio: invita, no culpa (RF-18, principio de constancia sin presión). */
export const reminderText = (plan: StudyPlan) => ({
  title: 'Tu rato de mandarín',
  body: `Después de ${plan.cue.trim()}, en ${plan.place.trim()}. Unos minutos bastan.`,
});

// --- Recordatorio: tabla de decisión (RF-18, RF-18.1) ---

export type ReminderSituation = {
  readonly hasPlan: boolean;
  readonly supported: boolean; // la web no tiene notificaciones programadas
  readonly permission: 'granted' | 'denied' | 'undetermined';
  readonly sessionCompletedToday: boolean;
};

export type ReminderDecision =
  | 'none' // sin plan: no hay nada que recordar
  | 'in_app' // web: aviso dentro de la app al abrirla
  | 'explain_permission' // sin permiso: explicar cómo activarlo; la app sigue funcionando
  | 'schedule_from_tomorrow' // ya estudió hoy: no avisar hoy (RF-18.1)
  | 'schedule_from_today';

export const decideReminder = (s: ReminderSituation): ReminderDecision => {
  if (!s.hasPlan) return 'none';
  if (!s.supported) return 'in_app';
  if (s.permission === 'denied') return 'explain_permission';
  return s.sessionCompletedToday ? 'schedule_from_tomorrow' : 'schedule_from_today';
};
