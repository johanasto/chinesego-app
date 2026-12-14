import type { Result } from '../../../shared';

export type ReminderError = 'permission_denied' | 'unsupported';
export type ReminderText = { readonly title: string; readonly body: string };

/**
 * Recordatorio local diario (RF-18, research R4). Sin internet ni servidor.
 * Cada aviso lleva la fecha en su identificador, así "saltar hoy" cancela solo el de hoy.
 */
export interface ReminderPort {
  /** false en la web: allí el aviso se muestra dentro de la app. */
  isSupported(): boolean;
  /** Programa los próximos días a la hora `HH:MM` (sustituye lo anterior). Pide permiso si hace falta. */
  schedule(time: string, text: ReminderText, options?: { fromTomorrow?: boolean }): Promise<Result<void, ReminderError>>;
  /** RF-18.1: hoy ya se estudió, no avisar hoy. */
  skipToday(): Promise<void>;
  cancel(): Promise<void>;
}

/** Días programados por adelantado. Se renuevan cada vez que se abre la app. */
export const REMINDER_DAYS_AHEAD = 14;
export const REMINDER_ID_PREFIX = 'mdc-recordatorio-';
