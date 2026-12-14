// Exportar e importar todo el progreso (T065, RF-12, SC-004). Importar va en dos pasos:
// `pick` lee y valida sin tocar nada; `restore` escribe todo en una sola transacción.
import { err, ok, toLocalDate, type LearnerId, type Result } from '../../../shared';
import {
  BACKUP_FORMAT,
  BACKUP_LISTS,
  BACKUP_TABLES,
  backupReminderDue,
  CURRENT_FORMAT_VERSION,
  LEARNER_COLUMNS,
  parseBackupText,
  type BackupError,
  type BackupFile,
  type BackupRow,
} from '../domain/backup';
import type { BackupPort } from '../ports/backup';
import type { ClockPort } from '../ports/clock';
import type { SqlDatabase, SqlValue } from '../ports/sqlDatabase';

export type BackupStatus = { readonly lastBackupAt: number | null; readonly reminderDue: boolean };

export type BackupService = {
  /** Crea el archivo y se lo entrega al usuario; si sale bien, anota la fecha del respaldo. */
  exportNow(learnerId: LearnerId): Promise<Result<{ fileName: string }, BackupError>>;
  /** El usuario elige un archivo; se valida entero. No escribe nada. */
  pick(): Promise<Result<BackupFile, BackupError>>;
  /** Sustituye el progreso de este dispositivo por el del respaldo: todo o nada. */
  restore(learnerId: LearnerId, file: BackupFile): Promise<Result<void, BackupError>>;
  status(learnerId: LearnerId): Promise<BackupStatus>;
  /** El respaldo como texto (para pruebas y para quien lo quiera guardar a mano). */
  build(learnerId: LearnerId): Promise<BackupFile>;
};

const columnList = (columns: Readonly<Record<string, unknown>>) => Object.keys(columns).join(', ');

export const createBackupService = (deps: {
  db: SqlDatabase;
  clock: ClockPort;
  port: BackupPort;
  appVersion: string;
  contentVersion: string;
}): BackupService => {
  const { db, clock, port } = deps;

  const build = async (learnerId: LearnerId): Promise<BackupFile> => {
    const learner = await db.first<BackupRow>(`SELECT ${columnList(LEARNER_COLUMNS)} FROM learner WHERE id = ?;`, [learnerId]);
    if (!learner) throw new Error('Estudiante no encontrado');
    const settingsRow = await db.first<{ json: string }>('SELECT json FROM settings WHERE learner_id = ?;', [learnerId]);
    let settings: Record<string, unknown> = {};
    try {
      const parsed: unknown = settingsRow ? JSON.parse(settingsRow.json) : {};
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) settings = parsed as Record<string, unknown>;
    } catch {
      // Ajustes dañados: se exportan los valores por defecto (objeto vacío).
    }
    const lists = {} as Record<(typeof BACKUP_LISTS)[number], BackupRow[]>;
    for (const name of BACKUP_LISTS) {
      const spec = BACKUP_TABLES[name];
      const order = spec.unique[0]!.join(', ');
      lists[name] = await db.all<BackupRow>(`SELECT ${columnList(spec.columns)} FROM ${spec.table} WHERE learner_id = ? ORDER BY ${order};`, [
        learnerId,
      ]);
    }
    return {
      format: BACKUP_FORMAT,
      formatVersion: CURRENT_FORMAT_VERSION,
      exportedAt: new Date(clock.now()).toISOString(),
      appVersion: deps.appVersion,
      contentVersion: deps.contentVersion,
      learner,
      settings,
      ...lists,
    };
  };

  return {
    build,

    exportNow: async (learnerId) => {
      const file = await build(learnerId);
      const fileName = `mandarin-de-calle-respaldo-${toLocalDate(clock.now())}.json`;
      const result = await port.exportTo(fileName, JSON.stringify(file));
      if (!result.ok) return result;
      await db.run('UPDATE learner SET last_backup_at = ? WHERE id = ?;', [clock.now(), learnerId]);
      return ok({ fileName });
    },

    pick: async () => {
      const text = await port.pickAndRead();
      return text.ok ? parseBackupText(text.value) : text;
    },

    restore: async (learnerId, file) => {
      const current = await db.first<{ last_known_now: number }>('SELECT last_known_now FROM learner WHERE id = ?;', [learnerId]);
      if (!current) return err('write_failed');
      const exportedAt = Date.parse(file.exportedAt);
      const learner: BackupRow = {
        ...file.learner,
        // El archivo es un respaldo hecho en `exportedAt`: cuenta como el último.
        last_backup_at: Math.max(Number(file.learner.last_backup_at ?? 0), exportedAt),
        last_known_now: Math.max(current.last_known_now, Number(file.learner.last_known_now)),
      };
      try {
        await db.transaction(async (tx) => {
          const names = Object.keys(LEARNER_COLUMNS);
          await tx.run(`UPDATE learner SET ${names.map((n) => `${n} = ?`).join(', ')} WHERE id = ?;`, [
            ...names.map((n) => learner[n] as SqlValue),
            learnerId,
          ]);
          await tx.run('DELETE FROM settings WHERE learner_id = ?;', [learnerId]);
          await tx.run('INSERT INTO settings (learner_id, json) VALUES (?, ?);', [learnerId, JSON.stringify(file.settings)]);
          for (const name of BACKUP_LISTS) {
            const spec = BACKUP_TABLES[name];
            const columns = Object.keys(spec.columns);
            await tx.run(`DELETE FROM ${spec.table} WHERE learner_id = ?;`, [learnerId]);
            const sql = `INSERT INTO ${spec.table} (learner_id, ${columns.join(', ')}) VALUES (?${', ?'.repeat(columns.length)});`;
            for (const row of file[name]) await tx.run(sql, [learnerId, ...columns.map((c) => row[c] as SqlValue)]);
          }
        });
      } catch {
        return err('write_failed');
      }
      return ok(undefined);
    },

    status: async (learnerId) => {
      const row = await db.first<{ last_backup_at: number | null; created_at: number }>(
        'SELECT last_backup_at, created_at FROM learner WHERE id = ?;',
        [learnerId],
      );
      if (!row) return { lastBackupAt: null, reminderDue: false };
      return {
        lastBackupAt: row.last_backup_at,
        reminderDue: backupReminderDue({ lastBackupAt: row.last_backup_at, createdAt: row.created_at, now: clock.now() }),
      };
    },
  };
};
