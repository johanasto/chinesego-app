// Ritmos del estudiante (data-model.md §2, RF-02).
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
