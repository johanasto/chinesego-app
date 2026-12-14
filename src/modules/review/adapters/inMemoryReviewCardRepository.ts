// Doble de prueba con el mismo comportamiento que SQLite (lo verifica la prueba de contrato).
import { err, ok } from '../../../shared';
import type { ReviewCard, ReviewLog } from '../domain/reviewCard';
import type { ReviewCardRepository } from '../ports/reviewCardRepository';

export const createInMemoryReviewCardRepository = (): ReviewCardRepository & { failNextSave(): void } => {
  const cards = new Map<string, ReviewCard>();
  const logs: ReviewLog[] = [];
  let failNext = false;
  const key = (learnerId: string, itemId: string) => `${learnerId}\u0000${itemId}`;
  const ofLearner = (learnerId: string) => [...cards.values()].filter((c) => c.learnerId === learnerId);

  return {
    failNextSave: () => {
      failNext = true;
    },
    getDue: async (learnerId, until) =>
      ofLearner(learnerId)
        .filter((c) => !c.suspended && c.due <= until)
        .sort((a, b) => a.due - b.due || a.itemId.localeCompare(b.itemId)),
    get: async (learnerId, itemId) => cards.get(key(learnerId, itemId)) ?? null,
    listSeenItemIds: async (learnerId) => new Set(ofLearner(learnerId).map((c) => c.itemId)),
    listRecentNotDue: async (learnerId, after, limit) =>
      ofLearner(learnerId)
        .filter((c) => !c.suspended && c.due > after)
        .sort((a, b) => (b.lastReview ?? 0) - (a.lastReview ?? 0) || a.itemId.localeCompare(b.itemId))
        .slice(0, limit),
    saveAnswer: async (card, log) => {
      if (failNext) {
        failNext = false;
        return err('io_error');
      }
      if (logs.some((l) => l.id === log.id)) return err('duplicate_log');
      cards.set(key(card.learnerId, card.itemId), card);
      logs.push(log);
      return ok(undefined);
    },
    setSuspended: async (learnerId, itemIds, suspended) => {
      for (const itemId of itemIds) {
        const card = cards.get(key(learnerId, itemId));
        if (card) cards.set(key(learnerId, itemId), { ...card, suspended });
      }
    },
    listAnswers: async (sessionId) =>
      logs.filter((l) => l.sessionId === sessionId).sort((a, b) => a.reviewedAt - b.reviewedAt),
  };
};
