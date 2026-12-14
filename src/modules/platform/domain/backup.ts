// Archivo de respaldo (data-model.md §6, RF-12, RNF-12). El archivo es NO confiable:
// se comprueba el tamaño, se lee como JSON y se valida entero, campo por campo, antes
// de escribir nada. Las filas usan los nombres de columna de SQLite, sin `learner_id`:
// al importar se asignan al estudiante de este dispositivo.
import { err, ok, parseLocalDate, type Result } from '../../../shared';

export const BACKUP_FORMAT = 'mandarin-de-calle-backup';
export const CURRENT_FORMAT_VERSION = 1;
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;
export const BACKUP_REMINDER_DAYS = 7;

export type BackupError = 'cancelled' | 'too_large' | 'unreadable' | 'invalid_schema' | 'newer_format' | 'write_failed';

type Scalar = string | number | null;
export type BackupRow = Readonly<Record<string, Scalar>>;

export type BackupFile = {
  readonly format: typeof BACKUP_FORMAT;
  readonly formatVersion: number;
  readonly exportedAt: string;
  readonly appVersion: string;
  readonly contentVersion: string;
  readonly learner: BackupRow;
  readonly settings: Readonly<Record<string, unknown>>;
  readonly cards: readonly BackupRow[];
  readonly logs: readonly BackupRow[];
  readonly sessions: readonly BackupRow[];
  readonly days: readonly BackupRow[];
  readonly seals: readonly BackupRow[];
  readonly itemProgress: readonly BackupRow[];
};

// --- Descripción de cada columna -------------------------------------------------------

type Column =
  | { type: 'text' }
  | { type: 'json' } // texto que debe ser JSON válido
  | { type: 'date' } // AAAA-MM-DD real
  | { type: 'int'; min?: number }
  | { type: 'real'; min?: number; max?: number }
  | { type: 'bool01' }
  | { type: 'enum'; values: readonly string[] };
type ColumnSpec = Column & { nullable?: boolean };

export type TableSpec = {
  /** Tabla de SQLite donde vive. */
  readonly table: string;
  readonly columns: Readonly<Record<string, ColumnSpec>>;
  /** Columnas que no pueden repetirse (además de learner_id). */
  readonly unique: readonly (readonly string[])[];
};

const text: ColumnSpec = { type: 'text' };
const int0: ColumnSpec = { type: 'int', min: 0 };
const instant: ColumnSpec = { type: 'int' };
const optionalInstant: ColumnSpec = { type: 'int', nullable: true };

export const LEARNER_COLUMNS: Readonly<Record<string, ColumnSpec>> = {
  created_at: instant,
  started_from_zero: { type: 'bool01' },
  plan_json: { type: 'json', nullable: true },
  last_backup_at: optionalInstant,
  last_known_now: instant,
  onboarded_at: optionalInstant,
};

/** Listas del respaldo, en el orden en que se escriben. */
export const BACKUP_TABLES = {
  cards: {
    table: 'review_card',
    unique: [['item_id']],
    columns: {
      item_id: text,
      state: { type: 'enum', values: ['new', 'learning', 'review', 'relearning'] },
      due: instant,
      stability: { type: 'real' },
      difficulty: { type: 'real' },
      reps: int0,
      lapses: int0,
      scheduled_days: int0,
      learning_steps: int0,
      last_review: optionalInstant,
      suspended: { type: 'bool01' },
      success_count: int0,
    },
  },
  logs: {
    table: 'review_log',
    unique: [['id']],
    columns: {
      id: text,
      item_id: text,
      exercise_type: { type: 'enum', values: ['audio_to_meaning', 'meaning_to_speech', 'hanzi_to_reading', 'complete_chunk'] },
      rating: { type: 'enum', values: ['again', 'hard', 'good', 'easy'] },
      reviewed_at: instant,
      elapsed_ms: int0,
      session_id: text,
    },
  },
  sessions: {
    table: 'study_session',
    unique: [['id'], ['study_date']],
    columns: {
      id: text,
      study_date: { type: 'date' },
      activities_json: { type: 'json' },
      cursor: int0,
      status: { type: 'enum', values: ['planned', 'in_progress', 'completed'] },
      started_at: optionalInstant,
      completed_at: optionalInstant,
      updated_at: optionalInstant,
    },
  },
  days: {
    table: 'study_day',
    unique: [['date']],
    columns: { date: { type: 'date' }, reviews: int0, minutes: { type: 'real', min: 0 }, spoken_seconds: { type: 'real', min: 0 } },
  },
  seals: {
    table: 'seal_state',
    unique: [['unit_id']],
    columns: {
      unit_id: text,
      status: { type: 'enum', values: ['upcoming', 'in_progress', 'stamped'] },
      progress: { type: 'real', min: 0, max: 1 },
      stamped_at: optionalInstant,
    },
  },
  itemProgress: {
    table: 'item_progress',
    unique: [['item_id']],
    columns: { item_id: text, learned_on: { type: 'date' }, recalled: { type: 'bool01' } },
  },
} as const satisfies Record<string, TableSpec>;

export type BackupListName = keyof typeof BACKUP_TABLES;
export const BACKUP_LISTS = Object.keys(BACKUP_TABLES) as BackupListName[];

const ROOT_KEYS = ['format', 'formatVersion', 'exportedAt', 'appVersion', 'contentVersion', 'learner', 'settings', ...BACKUP_LISTS];

// --- Validación -------------------------------------------------------------------------

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isJsonText = (value: string) => {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
};

const validValue = (spec: ColumnSpec, value: unknown): boolean => {
  if (value === null) return spec.nullable === true;
  switch (spec.type) {
    case 'text':
      return typeof value === 'string';
    case 'json':
      return typeof value === 'string' && isJsonText(value);
    case 'date':
      return typeof value === 'string' && parseLocalDate(value).ok;
    case 'enum':
      return typeof value === 'string' && spec.values.includes(value);
    case 'bool01':
      return value === 0 || value === 1;
    case 'int':
      return Number.isSafeInteger(value) && (spec.min === undefined || (value as number) >= spec.min);
    case 'real':
      return (
        typeof value === 'number' &&
        Number.isFinite(value) &&
        (spec.min === undefined || value >= spec.min) &&
        (spec.max === undefined || value <= spec.max)
      );
  }
};

/** Exactamente las columnas descritas: ni una de más ni una de menos. */
const validRow = (columns: Readonly<Record<string, ColumnSpec>>, row: unknown): row is BackupRow => {
  if (!isObject(row)) return false;
  const keys = Object.keys(row);
  const names = Object.keys(columns);
  if (keys.length !== names.length) return false;
  return names.every((name) => Object.hasOwn(row, name) && validValue(columns[name]!, row[name]));
};

const validList = (spec: TableSpec, list: unknown): boolean => {
  if (!Array.isArray(list) || !list.every((row) => validRow(spec.columns, row))) return false;
  return spec.unique.every((columns) => {
    const seen = new Set(list.map((row: BackupRow) => JSON.stringify(columns.map((c) => row[c]))));
    return seen.size === list.length;
  });
};

type Migrations = Readonly<Record<number, (old: Record<string, unknown>) => Record<string, unknown>>>;

/** Conversiones de una versión a la siguiente. La versión 1 es la primera: aún no hay ninguna. */
export const FORMAT_MIGRATIONS: Migrations = {};

export const validateBackup = (
  raw: unknown,
  options: { current: number; migrations: Migrations } = { current: CURRENT_FORMAT_VERSION, migrations: FORMAT_MIGRATIONS },
): Result<BackupFile, BackupError> => {
  if (!isObject(raw) || raw.format !== BACKUP_FORMAT) return err('invalid_schema');
  const version = raw.formatVersion;
  if (!Number.isSafeInteger(version) || (version as number) < 1) return err('invalid_schema');
  if ((version as number) > options.current) return err('newer_format');

  let file: Record<string, unknown> = raw;
  for (let v = version as number; v < options.current; v++) {
    const step = options.migrations[v];
    if (!step) return err('invalid_schema');
    file = step(file);
  }
  if (file.formatVersion !== options.current) return err('invalid_schema');

  const keys = Object.keys(file);
  if (keys.length !== ROOT_KEYS.length || !ROOT_KEYS.every((key) => Object.hasOwn(file, key))) return err('invalid_schema');
  if (typeof file.exportedAt !== 'string' || Number.isNaN(Date.parse(file.exportedAt))) return err('invalid_schema');
  if (typeof file.appVersion !== 'string' || typeof file.contentVersion !== 'string') return err('invalid_schema');
  if (!validRow(LEARNER_COLUMNS, file.learner) || !isObject(file.settings)) return err('invalid_schema');
  if (!BACKUP_LISTS.every((name) => validList(BACKUP_TABLES[name], file[name]))) return err('invalid_schema');
  return ok(file as BackupFile);
};

/** Del texto del archivo al respaldo validado: tamaño, luego JSON, luego esquema. */
export const parseBackupText = (text: string): Result<BackupFile, BackupError> => {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) return err('too_large');
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return err('unreadable');
  }
  return validateBackup(raw);
};

/** RF-20: ¿toca recordar el respaldo? Cada 7 días desde el último (o desde que empezó). */
export const backupReminderDue = (input: { lastBackupAt: number | null; createdAt: number; now: number }): boolean =>
  input.now - (input.lastBackupAt ?? input.createdAt) >= BACKUP_REMINDER_DAYS * 86_400_000;
