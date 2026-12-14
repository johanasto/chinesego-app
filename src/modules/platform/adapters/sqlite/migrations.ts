// Migraciones versionadas (principio IV). Nunca se edita una migración publicada:
// se añade una nueva. La versión se guarda en PRAGMA user_version.
import type { SqlDatabase } from '../../ports/sqlDatabase';

export type Migration = { readonly version: number; readonly name: string; readonly sql: string };

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'esquema inicial v0.1 (data-model.md §2–§5)',
    sql: `
      CREATE TABLE learner (
        id TEXT PRIMARY KEY,
        created_at INTEGER NOT NULL,
        started_from_zero INTEGER NOT NULL CHECK (started_from_zero IN (0, 1)),
        plan_json TEXT,
        last_backup_at INTEGER,
        last_known_now INTEGER NOT NULL
      );
      CREATE TABLE settings (
        learner_id TEXT PRIMARY KEY REFERENCES learner(id),
        json TEXT NOT NULL
      );
      CREATE TABLE review_card (
        learner_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        state TEXT NOT NULL CHECK (state IN ('new', 'learning', 'review', 'relearning')),
        due INTEGER NOT NULL,
        stability REAL NOT NULL,
        difficulty REAL NOT NULL,
        reps INTEGER NOT NULL CHECK (reps >= 0),
        lapses INTEGER NOT NULL CHECK (lapses >= 0),
        scheduled_days INTEGER NOT NULL DEFAULT 0,
        learning_steps INTEGER NOT NULL DEFAULT 0,
        last_review INTEGER,
        suspended INTEGER NOT NULL DEFAULT 0 CHECK (suspended IN (0, 1)),
        success_count INTEGER NOT NULL DEFAULT 0 CHECK (success_count >= 0),
        PRIMARY KEY (learner_id, item_id)
      );
      CREATE INDEX review_card_due ON review_card (learner_id, suspended, due);
      CREATE TABLE review_log (
        id TEXT PRIMARY KEY,
        learner_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        exercise_type TEXT NOT NULL CHECK (exercise_type IN
          ('audio_to_meaning', 'meaning_to_speech', 'hanzi_to_reading', 'complete_chunk')),
        rating TEXT NOT NULL CHECK (rating IN ('again', 'hard', 'good', 'easy')),
        reviewed_at INTEGER NOT NULL,
        elapsed_ms INTEGER NOT NULL CHECK (elapsed_ms >= 0),
        session_id TEXT NOT NULL
      );
      CREATE INDEX review_log_learner_time ON review_log (learner_id, reviewed_at);
      CREATE TABLE study_session (
        id TEXT PRIMARY KEY,
        learner_id TEXT NOT NULL,
        study_date TEXT NOT NULL,
        activities_json TEXT NOT NULL,
        cursor INTEGER NOT NULL DEFAULT 0 CHECK (cursor >= 0),
        status TEXT NOT NULL CHECK (status IN ('planned', 'in_progress', 'completed')),
        started_at INTEGER,
        completed_at INTEGER,
        UNIQUE (learner_id, study_date)
      );
      CREATE TABLE study_day (
        learner_id TEXT NOT NULL,
        date TEXT NOT NULL,
        reviews INTEGER NOT NULL DEFAULT 0 CHECK (reviews >= 0),
        minutes REAL NOT NULL DEFAULT 0 CHECK (minutes >= 0),
        spoken_seconds REAL NOT NULL DEFAULT 0 CHECK (spoken_seconds >= 0),
        PRIMARY KEY (learner_id, date)
      );
      CREATE TABLE seal_state (
        learner_id TEXT NOT NULL,
        unit_id TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('upcoming', 'in_progress', 'stamped')),
        progress REAL NOT NULL CHECK (progress >= 0 AND progress <= 1),
        stamped_at INTEGER,
        PRIMARY KEY (learner_id, unit_id)
      );
    `,
  },
  {
    version: 2,
    name: 'sesión: última actividad (retomar tras medianoche) e índice de respuestas por sesión',
    sql: `
      ALTER TABLE study_session ADD COLUMN updated_at INTEGER;
      CREATE INDEX review_log_session ON review_log (session_id);
    `,
  },
  {
    version: 3,
    name: 'estudiante: fecha en que terminó la bienvenida (US4)',
    sql: `
      ALTER TABLE learner ADD COLUMN onboarded_at INTEGER;
    `,
  },
  {
    version: 4,
    name: 'progreso por ítem para los sellos (US6): aprendido y recordado después',
    sql: `
      CREATE TABLE item_progress (
        learner_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        learned_on TEXT NOT NULL,
        recalled INTEGER NOT NULL CHECK (recalled IN (0, 1)),
        PRIMARY KEY (learner_id, item_id)
      );
    `,
  },
];

export type MigrationError = { kind: 'migration_failed'; version: number; cause: string } | { kind: 'newer_database'; version: number };

/** Aplica, en orden y cada una en su transacción, las migraciones pendientes. */
export const migrate = async (
  db: SqlDatabase,
  migrations: readonly Migration[] = MIGRATIONS,
): Promise<{ from: number; to: number }> => {
  const row = await db.first<{ user_version: number }>('PRAGMA user_version;');
  const from = row?.user_version ?? 0;
  const latest = migrations.reduce((max, m) => Math.max(max, m.version), 0);
  if (from > latest) {
    throw Object.assign(new Error(`La base de datos (v${from}) es más nueva que la app (v${latest}).`), {
      detail: { kind: 'newer_database', version: from } satisfies MigrationError,
    });
  }
  const pending = [...migrations].filter((m) => m.version > from).sort((a, b) => a.version - b.version);
  for (const migration of pending) {
    await db.transaction(async (tx) => {
      for (const statement of splitStatements(migration.sql)) await tx.run(statement);
      await tx.run(`PRAGMA user_version = ${migration.version};`);
    });
  }
  return { from, to: Math.max(from, latest) };
};

const splitStatements = (sql: string): string[] =>
  sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => `${s};`);
