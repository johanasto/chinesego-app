// API pública del módulo "platform": puertos de infraestructura que usan los demás módulos.
export type { AuthPort, EntitlementsPort, SyncPort } from './ports/account';
export type { ClockPort, IdPort } from './ports/clock';
export type { SqlDatabase, SqlExecutor, SqlValue } from './ports/sqlDatabase';
export { REMINDER_DAYS_AHEAD, type ReminderError, type ReminderPort, type ReminderText } from './ports/reminder';
export {
  BACKUP_FORMAT,
  CURRENT_FORMAT_VERSION,
  MAX_BACKUP_BYTES,
  type BackupError,
  type BackupFile,
} from './domain/backup';
export type { BackupPort } from './ports/backup';
export { createBackupService, type BackupService, type BackupStatus } from './application/backup';
export type { InstallHint, InstallPort, PersistencePort } from './ports/persistence';
