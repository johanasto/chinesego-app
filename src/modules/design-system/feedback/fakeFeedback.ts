// Doble de prueba: usa la misma tabla de decisión y anota lo que habría sonado y vibrado.
import type { HapticStrength, SoundName } from './decideFeedback';
import { createFeedback } from './createFeedback';
import type { FeedbackSignals } from './feedbackPort';

export const createFakeFeedback = (signals: Partial<FeedbackSignals> = {}) => {
  const sounds: SoundName[] = [];
  const haptics: HapticStrength[] = [];
  const feedback = createFeedback({
    sounds: { play: (s) => void sounds.push(s) },
    haptics: { impact: (h) => void haptics.push(h) },
    signals: {
      recording: signals.recording ?? (() => false),
      studyAudioPlaying: signals.studyAudioPlaying ?? (() => false),
      silentMode: signals.silentMode ?? (() => false),
    },
  });
  return { feedback, sounds, haptics };
};
