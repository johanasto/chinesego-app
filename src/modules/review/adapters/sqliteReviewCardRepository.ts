// ReviewCardRepository sobre el puerto SQL (expo-sqlite en la app, sql.js en las pruebas).
import type { SqlDatabase } from '../../platform';
import { asInstant, asItemId, asLearnerId, asSessionId, err, ok, type ItemId } from '../../../shared';
import type { CardState, ExerciseType, Rating, ReviewCard, ReviewLog } from '../domain/reviewCard';
import type { ReviewCardRepository } from '../ports/reviewCardRepository';

type CardRow = {
  learner_id: string;
  item_id: string;
  state: string;
  due: number;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  last_review: number | null;
  suspended: number;
  success_count: number;
};

type LogRow = {
  id: string;
  learner_id: string;
  item_id: string;
  exercise_type: string;
  rating: string;
  reviewed_at: number;
  elapsed_ms: number;
  session_id: string;
};

const toCard = (r: CardRow): ReviewCard => ({
  learnerId: asLearnerId(r.learner_id),
  itemId: asItemId(r.item_id),
  state: r.state as CardState,
  due: asInstant(r.due),
  stability: r.stability,
  difficulty: r.difficulty,
  scheduledDays: r.scheduled_days,
  learningSteps: r.learning_steps,
  reps: r.reps,
  lapses: r.lapses,
  lastReview: r.last_review === null ? null : asInstant(r.last_review),
  suspended: r.suspended === 1,
  successCount: r.success_count,
});

const toLog = (r: LogRow): ReviewLog => ({
  id: r.id,
  learnerId: asLearnerId(r.learner_id),
  itemId: asItemId(r.item_id),
  exerciseType: r.exercise_type as ExerciseType,
  rating: r.rating as Rating,
  reviewedAt: asInstant(r.reviewed_at),
  elapsedMs: r.elapsed_ms,
  sessionId: asSessionId(r.session_id),
});

const UPSERT_CARD = `
  INSERT INTO review_card (learner_id, item_id, state, due, stability, difficulty, scheduled_days,
    learning_steps, reps, lapses, last_review, suspended, success_count)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT (learner_id, item_id) DO UPDATE SET
    state = excluded.state, due = excluded.due, stability = excluded.stability,
    difficulty = excluded.difficulty, scheduled_days = excluded.scheduled_days,
    learning_steps = excluded.learning_steps, reps = excluded.reps, lapses = excluded.lapses,
    last_review = excluded.last_review, suspended = excluded.suspended,
    success_count = excluded.success_count;`;

const INSERT_LOG = `
  INSERT INTO review_log (id, learner_id, item_id, exercise_type, rating, reviewed_at, elapsed_ms, session_id)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?);`;

export const createSqliteReviewCardRepository = (db: SqlDatabase): ReviewCardRepository => ({
  getDue: async (learnerId, until) =>
    (
      await db.all<CardRow>(
        'SELECT * FROM review_card WHERE learner_id = ? AND suspended = 0 AND due <= ? ORDER BY due, item_id;',
        [learnerId, until],
      )
    ).map(toCard),

  get: async (learnerId, itemId) => {
    const row = await db.first<CardRow>('SELECT * FROM review_card WHERE learner_id = ? AND item_id = ?;', [learnerId, itemId]);
    return row ? toCard(row) : null;
  },

  listSeenItemIds: async (learnerId) =>
    new Set(
      (await db.all<{ item_id: string }>('SELECT item_id FROM review_card WHERE learner_id = ?;', [learnerId])).map(
        (r): ItemId => asItemId(r.item_id),
      ),
    ),

  listRecentNotDue: async (learnerId, after, limit) =>
    (
      await db.all<CardRow>(
        `SELECT * FROM review_card WHERE learner_id = ? AND suspended = 0 AND due > ?
         ORDER BY COALESCE(last_review, 0) DESC, item_id LIMIT ?;`,
        [learnerId, after, limit],
      )
    ).map(toCard),

  saveAnswer: async (card, log) => {
    try {
      await db.transaction(async (tx) => {
        await tx.run(UPSERT_CARD, [
          card.learnerId, card.itemId, card.state, card.due, card.stability, card.difficulty, card.scheduledDays,
          card.learningSteps, card.reps, card.lapses, card.lastReview, card.suspended ? 1 : 0, card.successCount,
        ]);
        await tx.run(INSERT_LOG, [
          log.id, log.learnerId, log.itemId, log.exerciseType, log.rating, log.reviewedAt, log.elapsedMs, log.sessionId,
        ]);
      });
      return ok(undefined);
    } catch (error) {
      const message = String(error);
      if (/UNIQUE|PRIMARY KEY/i.test(message)) return err('duplicate_log');
      if (/full|quota/i.test(message)) return err('quota_exceeded');
      return err('io_error');
    }
  },

  setSuspended: async (learnerId, itemIds, suspended) => {
    await db.transaction(async (tx) => {
      for (const itemId of itemIds) {
        await tx.run('UPDATE review_card SET suspended = ? WHERE learner_id = ? AND item_id = ?;', [
          suspended ? 1 : 0, learnerId, itemId,
        ]);
      }
    });
  },

  listAnswers: async (sessionId) =>
    (await db.all<LogRow>('SELECT * FROM review_log WHERE session_id = ? ORDER BY reviewed_at, rowid;', [sessionId])).map(toLog),
});
