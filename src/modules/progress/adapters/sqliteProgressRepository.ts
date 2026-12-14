import type { SqlDatabase } from '../../platform';
import { asInstant, asItemId, asUnitId, type ItemId, type LocalDate } from '../../../shared';
import type { ItemProgress, Seal, SealStatus } from '../domain/seals';
import type { DayActivity } from '../domain/weeks';
import type { ProgressRepository } from '../ports/progressRepository';

type DayRow = { date: string; reviews: number; minutes: number; spoken_seconds: number };
type ItemRow = { item_id: string; learned_on: string; recalled: number };
type SealRow = { unit_id: string; status: string; progress: number; stamped_at: number | null };

const toDay = (r: DayRow): DayActivity => ({
  date: r.date as LocalDate,
  reviews: r.reviews,
  minutes: r.minutes,
  spokenSeconds: r.spoken_seconds,
});

export const createSqliteProgressRepository = (db: SqlDatabase): ProgressRepository => ({
  record: async (learnerId, { date, delta, item, seals }) => {
    await db.transaction(async (tx) => {
      await tx.run(
        `INSERT INTO study_day (learner_id, date, reviews, minutes, spoken_seconds) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (learner_id, date) DO UPDATE SET reviews = reviews + excluded.reviews,
           minutes = minutes + excluded.minutes, spoken_seconds = spoken_seconds + excluded.spoken_seconds;`,
        [learnerId, date, delta.reviews, delta.minutes, delta.spokenSeconds],
      );
      await tx.run(
        `INSERT INTO item_progress (learner_id, item_id, learned_on, recalled) VALUES (?, ?, ?, ?)
         ON CONFLICT (learner_id, item_id) DO UPDATE SET learned_on = excluded.learned_on, recalled = excluded.recalled;`,
        [learnerId, item.itemId, item.learnedOn, item.recalled ? 1 : 0],
      );
      for (const seal of seals) {
        await tx.run(
          `INSERT INTO seal_state (learner_id, unit_id, status, progress, stamped_at) VALUES (?, ?, ?, ?, ?)
           ON CONFLICT (learner_id, unit_id) DO UPDATE SET status = excluded.status, progress = excluded.progress,
             stamped_at = excluded.stamped_at;`,
          [learnerId, seal.unitId, seal.status, seal.progress, seal.stampedAt],
        );
      }
    });
  },
  latestDay: async (learnerId) => {
    const row = await db.first<{ date: string | null }>('SELECT MAX(date) AS date FROM study_day WHERE learner_id = ?;', [learnerId]);
    return (row?.date ?? null) as LocalDate | null;
  },
  listDays: async (learnerId, from, to) =>
    (
      await db.all<DayRow>(
        'SELECT date, reviews, minutes, spoken_seconds FROM study_day WHERE learner_id = ? AND date BETWEEN ? AND ? ORDER BY date;',
        [learnerId, from, to],
      )
    ).map(toDay),
  itemProgress: async (learnerId) => {
    const rows = await db.all<ItemRow>('SELECT item_id, learned_on, recalled FROM item_progress WHERE learner_id = ?;', [learnerId]);
    return new Map<ItemId, ItemProgress>(
      rows.map((r) => [asItemId(r.item_id), { itemId: asItemId(r.item_id), learnedOn: r.learned_on as LocalDate, recalled: r.recalled === 1 }]),
    );
  },
  getSeals: async (learnerId) =>
    (await db.all<SealRow>('SELECT unit_id, status, progress, stamped_at FROM seal_state WHERE learner_id = ?;', [learnerId])).map(
      (r): Seal => ({
        unitId: asUnitId(r.unit_id),
        status: r.status as SealStatus,
        progress: r.progress,
        stampedAt: r.stamped_at === null ? null : asInstant(r.stamped_at),
      }),
    ),
});
