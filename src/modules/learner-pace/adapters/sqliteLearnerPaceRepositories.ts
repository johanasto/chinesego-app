import type { SqlDatabase } from '../../platform';
import { asInstant, asLearnerId, asSessionId, type LocalDate } from '../../../shared';
import type { Activity } from '../domain/composeSession';
import type { SessionStatus, StudySession } from '../domain/session';
import { parseSettings } from '../domain/settings';
import type { SessionRepository, SettingsRepository } from '../ports/repositories';

type SessionRow = {
  id: string;
  learner_id: string;
  study_date: string;
  activities_json: string;
  cursor: number;
  status: string;
  started_at: number | null;
  completed_at: number | null;
  updated_at: number | null;
};

const toSession = (r: SessionRow): StudySession => ({
  id: asSessionId(r.id),
  learnerId: asLearnerId(r.learner_id),
  studyDate: r.study_date as LocalDate,
  activities: JSON.parse(r.activities_json) as Activity[],
  cursor: r.cursor,
  status: r.status as SessionStatus,
  startedAt: r.started_at === null ? null : asInstant(r.started_at),
  completedAt: r.completed_at === null ? null : asInstant(r.completed_at),
  updatedAt: asInstant(r.updated_at ?? r.started_at ?? 0),
});

export const createSqliteSessionRepository = (db: SqlDatabase): SessionRepository => ({
  get: async (id) => {
    const row = await db.first<SessionRow>('SELECT * FROM study_session WHERE id = ?;', [id]);
    return row ? toSession(row) : null;
  },
  latest: async (learnerId) => {
    const row = await db.first<SessionRow>(
      'SELECT * FROM study_session WHERE learner_id = ? ORDER BY COALESCE(updated_at, 0) DESC, study_date DESC LIMIT 1;',
      [learnerId],
    );
    return row ? toSession(row) : null;
  },
  save: async (s) => {
    // Una sola sesión por día: si se rehace la del día (p. ej. tras importar), se reemplaza.
    await db.run(
      `INSERT INTO study_session (id, learner_id, study_date, activities_json, cursor, status, started_at, completed_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET activities_json = excluded.activities_json, cursor = excluded.cursor,
         status = excluded.status, started_at = excluded.started_at, completed_at = excluded.completed_at,
         updated_at = excluded.updated_at;`,
      [s.id, s.learnerId, s.studyDate, JSON.stringify(s.activities), s.cursor, s.status, s.startedAt, s.completedAt, s.updatedAt],
    );
  },
});

export const createSqliteSettingsRepository = (db: SqlDatabase): SettingsRepository => ({
  get: async (learnerId) => {
    const row = await db.first<{ json: string }>('SELECT json FROM settings WHERE learner_id = ?;', [learnerId]);
    if (!row) return parseSettings(undefined);
    try {
      return parseSettings(JSON.parse(row.json));
    } catch {
      return parseSettings(undefined);
    }
  },
  save: async (learnerId, settings) => {
    await db.run(
      'INSERT INTO settings (learner_id, json) VALUES (?, ?) ON CONFLICT (learner_id) DO UPDATE SET json = excluded.json;',
      [learnerId, JSON.stringify(parseSettings(settings))],
    );
  },
});
