import type { ItemId, LearnerId, LocalDate } from '../../../shared';
import type { ItemProgress, Seal } from '../domain/seals';
import type { ActivityDelta, DayActivity } from '../domain/weeks';

/** Lo que cambia con una respuesta. Se guarda todo junto o nada (RNF-11). */
export type ProgressChange = {
  readonly date: LocalDate;
  readonly delta: ActivityDelta;
  readonly item: ItemProgress;
  /** Sellos cuyo estado cambió (puede estar vacío). */
  readonly seals: readonly Seal[];
};

/** Constancia, progreso por ítem y sellos (data-model §5, contracts/puertos.md). */
export interface ProgressRepository {
  /** Suma la actividad al día y guarda el ítem y los sellos en una sola operación. */
  record(learnerId: LearnerId, change: ProgressChange): Promise<void>;
  /** Fecha más reciente con actividad (caso límite del reloj atrasado). */
  latestDay(learnerId: LearnerId): Promise<LocalDate | null>;
  /** Días con actividad entre `from` y `to`, ambos incluidos, en orden. */
  listDays(learnerId: LearnerId, from: LocalDate, to: LocalDate): Promise<readonly DayActivity[]>;
  itemProgress(learnerId: LearnerId): Promise<ReadonlyMap<ItemId, ItemProgress>>;
  getSeals(learnerId: LearnerId): Promise<readonly Seal[]>;
}
