import type { FeedbackKind, HapticStrength, SoundName } from './decideFeedback';

/** Sonidos y vibraciones de la interfaz (contracts/puertos.md; RF-11.1, RNF-09). */
export interface FeedbackPort {
  /** Pide el sonido y la vibración de un momento; la tabla decide si tocan. Nunca falla. */
  cue(kind: FeedbackKind): void;
  /** Aplica los interruptores de Ajustes (separados; por defecto los dos activos). */
  configure(prefs: { uiSounds: boolean; haptics: boolean }): void;
}

/** Salidas físicas: las implementan expo-audio y expo-haptics (o un doble en pruebas). */
export type SoundOutput = { play(sound: SoundName): void };
export type HapticOutput = { impact(strength: HapticStrength): void };

/** Lo que pasa ahora mismo con el audio del estudio (lo informan speech y la plataforma). */
export type FeedbackSignals = { recording(): boolean; studyAudioPlaying(): boolean; silentMode(): boolean };
