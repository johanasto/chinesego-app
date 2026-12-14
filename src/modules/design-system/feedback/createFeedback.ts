// Une la tabla de decisión con las salidas reales. Un fallo de audio o vibración nunca
// interrumpe el estudio: se ignora (todo lo que comunica un sonido también se ve).
import { decideFeedback } from './decideFeedback';
import type { FeedbackPort, FeedbackSignals, HapticOutput, SoundOutput } from './feedbackPort';

export const createFeedback = (deps: { sounds: SoundOutput; haptics: HapticOutput; signals: FeedbackSignals }): FeedbackPort => {
  let prefs = { uiSounds: true, haptics: true };
  return {
    configure: (next) => {
      prefs = { uiSounds: next.uiSounds, haptics: next.haptics };
    },
    cue: (kind) => {
      const decision = decideFeedback(kind, {
        ...prefs,
        recording: deps.signals.recording(),
        studyAudioPlaying: deps.signals.studyAudioPlaying(),
        silentMode: deps.signals.silentMode(),
      });
      try {
        if (decision.sound) deps.sounds.play(decision.sound);
        if (decision.haptic) deps.haptics.impact(decision.haptic);
      } catch {
        // Silencio: la interfaz ya muestra lo mismo con texto.
      }
    },
  };
};
