// API pública del módulo "platform": puertos de infraestructura que usan los demás módulos.
export type { AuthPort, EntitlementsPort, SyncPort } from './ports/account';
export type { ClockPort, IdPort } from './ports/clock';
export type { SqlDatabase, SqlExecutor, SqlValue } from './ports/sqlDatabase';
export { REMINDER_DAYS_AHEAD, type ReminderError, type ReminderPort, type ReminderText } from './ports/reminder';
