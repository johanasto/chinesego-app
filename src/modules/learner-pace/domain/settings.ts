// Ajustes del estudiante con sus valores por defecto (data-model.md §2, RF-11).
import type { PaceName } from './pace';

// Mismo conjunto que curriculum/pinyinVisibility (el dominio no importa otros módulos).
export type PinyinMode = 'siempre' | 'desvanecido' | 'nunca';
export type ThemeSetting = 'claro' | 'oscuro' | 'auto';

export type Settings = {
  readonly pace: PaceName;
  readonly targetRetention: number;
  readonly pinyinMode: PinyinMode;
  readonly audioRate: number;
  /** Voz del audio (RF-11.2); null = la voz por defecto del paquete. */
  readonly voice: string | null;
  readonly theme: ThemeSetting;
  readonly reduceMotion: boolean | null; // null = sigue al sistema
  readonly uiSounds: boolean;
  readonly haptics: boolean;
  readonly slangEnabled: boolean;
  readonly minDaysPerWeek: number;
  readonly hideGamification: boolean;
  readonly reminderTime: string | null;
  readonly keepRecordings: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  pace: 'estandar',
  targetRetention: 0.9,
  pinyinMode: 'siempre',
  audioRate: 1,
  voice: null,
  theme: 'auto',
  reduceMotion: null,
  uiSounds: true,
  haptics: true,
  slangEnabled: true,
  minDaysPerWeek: 5,
  hideGamification: false,
  reminderTime: null,
  keepRecordings: false,
};

const inRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const oneOf = <T extends string>(value: unknown, options: readonly T[]): value is T =>
  typeof value === 'string' && (options as readonly string[]).includes(value);
const bool = (value: unknown): value is boolean => typeof value === 'boolean';

/**
 * Lee ajustes guardados (posiblemente de una versión anterior o dañados): cada campo
 * inválido o ausente vuelve a su valor por defecto, nunca rompe la app.
 */
export const parseSettings = (raw: unknown): Settings => {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  return {
    pace: oneOf(r.pace, ['relajado', 'estandar', 'intensivo'] as const) ? r.pace : d.pace,
    targetRetention: inRange(r.targetRetention, 0.8, 0.95) ? r.targetRetention : d.targetRetention,
    pinyinMode: oneOf(r.pinyinMode, ['siempre', 'desvanecido', 'nunca'] as const) ? r.pinyinMode : d.pinyinMode,
    audioRate: inRange(r.audioRate, 0.5, 1.25) ? r.audioRate : d.audioRate,
    voice: typeof r.voice === 'string' && /^[a-z0-9-]+$/.test(r.voice) ? r.voice : d.voice,
    theme: oneOf(r.theme, ['claro', 'oscuro', 'auto'] as const) ? r.theme : d.theme,
    reduceMotion: bool(r.reduceMotion) || r.reduceMotion === null ? (r.reduceMotion as boolean | null) : d.reduceMotion,
    uiSounds: bool(r.uiSounds) ? r.uiSounds : d.uiSounds,
    haptics: bool(r.haptics) ? r.haptics : d.haptics,
    slangEnabled: bool(r.slangEnabled) ? r.slangEnabled : d.slangEnabled,
    minDaysPerWeek: inRange(r.minDaysPerWeek, 1, 7) && Number.isInteger(r.minDaysPerWeek) ? r.minDaysPerWeek : d.minDaysPerWeek,
    hideGamification: bool(r.hideGamification) ? r.hideGamification : d.hideGamification,
    reminderTime:
      typeof r.reminderTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.reminderTime) ? r.reminderTime : d.reminderTime,
    keepRecordings: bool(r.keepRecordings) ? r.keepRecordings : d.keepRecordings,
  };
};
