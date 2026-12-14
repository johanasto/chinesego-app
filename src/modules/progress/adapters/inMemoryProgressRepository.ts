// Doble en memoria con el mismo comportamiento que SQLite (prueba de contrato).
import type { ItemId, LocalDate } from '../../../shared';
import type { ItemProgress, Seal } from '../domain/seals';
import { addDelta, type DayActivity } from '../domain/weeks';
import type { ProgressRepository } from '../ports/progressRepository';

export const createInMemoryProgressRepository = (): ProgressRepository => {
  const days = new Map<string, Map<LocalDate, DayActivity>>();
  const items = new Map<string, Map<ItemId, ItemProgress>>();
  const seals = new Map<string, Map<string, Seal>>();
  const of = <K, V>(store: Map<string, Map<K, V>>, learnerId: string) => {
    const map = store.get(learnerId) ?? new Map<K, V>();
    store.set(learnerId, map);
    return map;
  };
  return {
    record: async (learnerId, change) => {
      const learnerDays = of(days, learnerId);
      learnerDays.set(change.date, addDelta(learnerDays.get(change.date) ?? null, change.date, change.delta));
      of(items, learnerId).set(change.item.itemId, change.item);
      change.seals.forEach((seal) => of(seals, learnerId).set(seal.unitId, seal));
    },
    latestDay: async (learnerId) => [...of(days, learnerId).keys()].sort().at(-1) ?? null,
    listDays: async (learnerId, from, to) =>
      [...of(days, learnerId).values()].filter((d) => d.date >= from && d.date <= to).sort((a, b) => a.date.localeCompare(b.date)),
    itemProgress: async (learnerId) => new Map(of(items, learnerId)),
    getSeals: async (learnerId) => [...of(seals, learnerId).values()],
  };
};
