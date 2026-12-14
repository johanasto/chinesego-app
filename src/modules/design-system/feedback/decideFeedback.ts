// Qué sonido y qué vibración tocan en cada momento (docs/design-system.md, "Sonido y
// vibración"; RF-11.1, RNF-09). Puro: sin Expo, para probarlo con una tabla de decisión.

export type FeedbackKind = 'correct' | 'wrong' | 'seal' | 'session_done';
export type SoundName = 'pincel' | 'madera' | 'acorde';
export type HapticStrength = 'light' | 'medium';

export type FeedbackContext = {
  readonly uiSounds: boolean;
  readonly haptics: boolean;
  readonly recording: boolean;
  readonly studyAudioPlaying: boolean;
  /** Modo silencio del teléfono (si la plataforma lo informa). */
  readonly silentMode: boolean;
};

export type FeedbackDecision = { readonly sound: SoundName | null; readonly haptic: HapticStrength | null };

const TABLE: Record<FeedbackKind, FeedbackDecision> = {
  correct: { sound: 'pincel', haptic: 'light' },
  wrong: { sound: null, haptic: null }, // sin rojo ni zumbidos: solo se ve la forma correcta
  seal: { sound: 'madera', haptic: 'medium' },
  session_done: { sound: 'acorde', haptic: 'light' },
};

const NOTHING: FeedbackDecision = { sound: null, haptic: null };

export const decideFeedback = (kind: FeedbackKind, ctx: FeedbackContext): FeedbackDecision => {
  // El protagonista es el idioma: mientras se graba o suena el estudio, nada de la interfaz.
  if (ctx.recording || ctx.studyAudioPlaying) return NOTHING;
  const row = TABLE[kind];
  return {
    sound: ctx.uiSounds && !ctx.silentMode ? row.sound : null,
    haptic: ctx.haptics ? row.haptic : null,
  };
};
