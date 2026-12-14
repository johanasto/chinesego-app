// Programador de repasos: envoltorio de ts-fsrs (ADR 0005, RF-05). Es la única librería
// externa que el dominio puede usar; el resto del código solo ve nuestros tipos.
import { createEmptyCard, fsrs, Rating as FsrsRating, State as FsrsState, type Card as FsrsCard, type Grade } from 'ts-fsrs';

import { asInstant, err, ok, type Instant, type ItemId, type LearnerId, type Result } from '../../../shared';
import type { CardState, Rating, ReviewCard } from './reviewCard';

export const MIN_RETENTION = 0.8;
export const MAX_RETENTION = 0.95;
export const DEFAULT_RETENTION = 0.9;

export type Scheduler = {
  readonly retention: number;
  newCard(learnerId: LearnerId, itemId: ItemId, now: Instant): ReviewCard;
  next(card: ReviewCard, now: Instant, rating: Rating): ReviewCard;
};

export type RetentionError = 'retention_out_of_range';

const STATE_TO_FSRS: Record<CardState, FsrsState> = {
  new: FsrsState.New,
  learning: FsrsState.Learning,
  review: FsrsState.Review,
  relearning: FsrsState.Relearning,
};
const STATE_FROM_FSRS: Record<FsrsState, CardState> = {
  [FsrsState.New]: 'new',
  [FsrsState.Learning]: 'learning',
  [FsrsState.Review]: 'review',
  [FsrsState.Relearning]: 'relearning',
};
const RATING_TO_FSRS: Record<Rating, Grade> = {
  again: FsrsRating.Again,
  hard: FsrsRating.Hard,
  good: FsrsRating.Good,
  easy: FsrsRating.Easy,
};

const toFsrs = (card: ReviewCard): FsrsCard => ({
  due: new Date(card.due),
  stability: card.stability,
  difficulty: card.difficulty,
  scheduled_days: card.scheduledDays,
  learning_steps: card.learningSteps,
  reps: card.reps,
  lapses: card.lapses,
  state: STATE_TO_FSRS[card.state],
  ...(card.lastReview === null ? {} : { last_review: new Date(card.lastReview) }),
});

const fromFsrs = (base: ReviewCard, next: FsrsCard): Omit<ReviewCard, 'successCount'> => ({
  learnerId: base.learnerId,
  itemId: base.itemId,
  state: STATE_FROM_FSRS[next.state],
  due: asInstant(next.due.getTime()),
  stability: next.stability,
  difficulty: next.difficulty,
  scheduledDays: next.scheduled_days,
  learningSteps: next.learning_steps,
  reps: next.reps,
  lapses: next.lapses,
  lastReview: next.last_review ? asInstant(next.last_review.getTime()) : null,
  suspended: base.suspended,
});

/** Retención objetivo entre 80 % y 95 % (RF-05). Fuera de rango → error tipado. */
export const createScheduler = (retention: number = DEFAULT_RETENTION): Result<Scheduler, RetentionError> => {
  if (!(retention >= MIN_RETENTION && retention <= MAX_RETENTION)) return err('retention_out_of_range');
  // Sin "fuzz": el mismo historial da siempre el mismo resultado (pruebas deterministas).
  const engine = fsrs({ request_retention: retention, enable_fuzz: false });

  return ok({
    retention,
    newCard: (learnerId, itemId, now) => {
      const empty = createEmptyCard(new Date(now));
      const base: ReviewCard = {
        learnerId,
        itemId,
        state: 'new',
        due: now,
        stability: 0,
        difficulty: 0,
        scheduledDays: 0,
        learningSteps: 0,
        reps: 0,
        lapses: 0,
        lastReview: null,
        suspended: false,
        successCount: 0,
      };
      return { ...fromFsrs(base, empty), successCount: 0 };
    },
    next: (card, now, rating) => {
      const result = engine.next(toFsrs(card), new Date(now), RATING_TO_FSRS[rating]);
      const success = rating === 'good' || rating === 'easy';
      const updated = { ...fromFsrs(card, result.card), successCount: card.successCount + (success ? 1 : 0) };
      // Invariante (data-model.md §3): tras responder, la fecha de repaso nunca queda en el pasado.
      return updated.due < now ? { ...updated, due: now } : updated;
    },
  });
};
