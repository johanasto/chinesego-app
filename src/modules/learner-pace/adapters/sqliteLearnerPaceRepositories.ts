import type { SqlDatabase } from '../../platform';
import { asInstant, asLearnerId, asSessionId, type LocalDate } from '../../../shared';
import type { Activity } from '../domain/composeSession';
import type { SessionStatus, StudySession } from '../domain/session';
import { parseSettings } from '../domain/settings';
import type { Learner } from '../domain/learner';
import type { StudyPlan } from '../domain/onboarding';
import type { LearnerRepository, SessionRepository, SettingsRepository } from '../ports/repositories';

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

type LearnerRow = {
  id: string;
  created_at: number;
  started_from_zero: number;
  plan_json: string | null;
  last_backup_at: number | null;
  last_known_now: number;
  onboarded_at: number | null;
};

const parsePlan = (json: string | null): StudyPlan | null => {
  if (!json) return null;
  try {
    const raw = JSON.parse(json) as Partial<StudyPlan>;
    return typeof raw.cue === 'string' && typeof raw.place === 'string' && typeof raw.time === 'string'
      ? { cue: raw.cue, place: raw.place, time: raw.time }
      : null;
  } catch {
    return null;
  }
};

export const createSqliteLearnerRepository = (db: SqlDatabase): LearnerRepository => ({
  get: async (id) => {
    const r = await db.first<LearnerRow>('SELECT * FROM learner WHERE id = ?;', [id]);
    if (!r) return null;
    return {
      id: asLearnerId(r.id),
      createdAt: asInstant(r.created_at),
      startedFromZero: r.started_from_zero === 1,
      plan: parsePlan(r.plan_json),
      lastBackupAt: r.last_backup_at === null ? null : asInstant(r.last_backup_at),
      lastKnownNow: asInstant(r.last_known_now),
      onboardedAt: r.onboarded_at === null ? null : asInstant(r.onboarded_at),
    } satisfies Learner;
  },
  save: async (l) => {
    await db.run(
      `INSERT INTO learner (id, created_at, started_from_zero, plan_json, last_backup_at, last_known_now, onboarded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET started_from_zero = excluded.started_from_zero, plan_json = excluded.plan_json,
         last_backup_at = excluded.last_backup_at, last_known_now = excluded.last_known_now,
         onboarded_at = excluded.onboarded_at;`,
      [l.id, l.createdAt, l.startedFromZero ? 1 : 0, l.plan ? JSON.stringify(l.plan) : null, l.lastBackupAt, l.lastKnownNow, l.onboardedAt],
    );
  },
});
