// Casos de uso del ritmo (US3, RF-02): ver las opciones con su fecha estimada y elegir una.
import type { ClockPort } from '../../platform';
import type { ContentRepository } from '../../curriculum';
import type { ReviewCardRepository } from '../../review';
import type { ItemId, LearnerId } from '../../../shared';
import { estimateFinishDate, ITEMS_TO_FINISH, PACES, type FinishEstimate, type Pace, type PaceName } from '../domain/pace';
import type { SettingsRepository } from '../ports/repositories';
import type { StudyService } from './studyService';

export type PaceOption = { readonly pace: Pace; readonly hsk1: FinishEstimate; readonly hsk4: FinishEstimate };

export type PacePlan = {
  readonly current: PaceName;
  readonly daysPerWeek: number;
  readonly options: readonly PaceOption[];
};

export type PaceService = {
  plan(learnerId: LearnerId): Promise<PacePlan>;
  /** Guarda el ritmo; la sesión de hoy se rehace si aún no se empezó. Devuelve el plan nuevo. */
  choose(learnerId: LearnerId, pace: PaceName): Promise<PacePlan>;
};

const ORDER: readonly PaceName[] = ['relajado', 'estandar', 'intensivo'];

export const createPaceService = (deps: {
  clock: ClockPort;
  content: ContentRepository;
  cards: ReviewCardRepository;
  settings: SettingsRepository;
  study: Pick<StudyService, 'replanIfNotStarted'>;
}): PaceService => {
  const seenUpTo = async (seen: ReadonlySet<ItemId>, maxLevel: number) => {
    const items = await Promise.all([...seen].map((id) => deps.content.getItem(id)));
    return items.filter((item) => item !== null && item.level <= maxLevel).length;
  };

  const plan = async (learnerId: LearnerId): Promise<PacePlan> => {
    const [prefs, seen] = await Promise.all([deps.settings.get(learnerId), deps.cards.listSeenItemIds(learnerId)]);
    const [seen1, seen4] = await Promise.all([seenUpTo(seen, 1), seenUpTo(seen, 4)]);
    const today = deps.clock.today();
    const estimate = (pace: Pace, totalItems: number, seenItems: number) =>
      estimateFinishDate({ today, pace, daysPerWeek: prefs.minDaysPerWeek, totalItems, seenItems });
    return {
      current: prefs.pace,
      daysPerWeek: prefs.minDaysPerWeek,
      options: ORDER.map((name) => ({
        pace: PACES[name],
        hsk1: estimate(PACES[name], ITEMS_TO_FINISH[1], seen1),
        hsk4: estimate(PACES[name], ITEMS_TO_FINISH[4], seen4),
      })),
    };
  };

  return {
    plan,
    choose: async (learnerId, pace) => {
      const prefs = await deps.settings.get(learnerId);
      if (prefs.pace !== pace) {
        await deps.settings.save(learnerId, { ...prefs, pace });
        await deps.study.replanIfNotStarted(learnerId);
      }
      return plan(learnerId);
    },
  };
};
