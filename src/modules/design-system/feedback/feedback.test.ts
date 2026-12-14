// T059 (RF-11.1, RNF-09): tabla de decisión de sonidos y vibración de la interfaz.
// Condiciones: sonidos on/off × vibración on/off × grabando × audio de estudio × modo silencio.
// Regla de oro: si se graba o suena audio de estudio, silencio total (ni sonido ni vibración).
import { decideFeedback, type FeedbackContext, type FeedbackKind } from './decideFeedback';

const ctx = (over: Partial<FeedbackContext> = {}): FeedbackContext => ({
  uiSounds: true,
  haptics: true,
  recording: false,
  studyAudioPlaying: false,
  silentMode: false,
  ...over,
});

describe('tabla de decisión por momento (design-system: Sonido y vibración)', () => {
  it.each([
    ['correct', 'pincel', 'light'],
    ['wrong', null, null], // nunca un zumbido de error
    ['seal', 'madera', 'medium'],
    ['session_done', 'acorde', 'light'],
  ] as const)('%s → sonido %s, vibración %s', (kind, sound, haptic) => {
    expect(decideFeedback(kind, ctx())).toEqual({ sound, haptic });
  });
});

describe('tabla de decisión por condiciones (acierto)', () => {
  // Columnas: sonidos, vibración, grabando, audio de estudio, silencio → sonido, vibración.
  it.each([
    [true, true, false, false, false, 'pincel', 'light'], // R1: todo activo
    [false, true, false, false, false, null, 'light'], // R2: sin sonidos, vibra
    [true, false, false, false, false, 'pincel', null], // R3: sin vibración, suena
    [false, false, false, false, false, null, null], // R4: todo apagado
    [true, true, true, false, false, null, null], // R5: grabando → silencio total
    [true, true, false, true, false, null, null], // R6: audio de estudio → silencio total
    [true, true, true, true, false, null, null], // R7: ambos
    [true, true, false, false, true, null, 'light'], // R8: modo silencio → sin sonido, vibra
    [true, false, false, false, true, null, null], // R9: silencio y sin vibración
    [false, true, true, false, true, null, null], // R10: grabando gana a todo
  ] as const)('sonidos=%s vibración=%s grabando=%s estudio=%s silencio=%s → %s / %s', (uiSounds, haptics, recording, studyAudioPlaying, silentMode, sound, haptic) => {
    expect(decideFeedback('correct', { uiSounds, haptics, recording, studyAudioPlaying, silentMode })).toEqual({ sound, haptic });
  });
});

it('el error nunca suena ni vibra, en ninguna combinación', () => {
  const bools = [true, false];
  for (const uiSounds of bools)
    for (const haptics of bools)
      for (const silentMode of bools)
        expect(decideFeedback('wrong' as FeedbackKind, ctx({ uiSounds, haptics, silentMode }))).toEqual({ sound: null, haptic: null });
});
