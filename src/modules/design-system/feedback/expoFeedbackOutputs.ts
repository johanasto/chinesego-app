// Salidas reales: sonidos con expo-audio (precargados, volumen por debajo del estudio) y
// vibración con expo-haptics. Los reproductores de la interfaz son aparte de los del estudio:
// no cambian el modo de audio ni cortan lo que suena.
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

import type { HapticStrength, SoundName } from './decideFeedback';
import type { HapticOutput, SoundOutput } from './feedbackPort';

const FILES: Record<SoundName, number> = {
  pincel: require('../../../../assets/sounds/pincel.wav'),
  madera: require('../../../../assets/sounds/madera.wav'),
  acorde: require('../../../../assets/sounds/acorde.wav'),
};

/** Volumen de la interfaz: por debajo del audio de estudio (design-system). */
export const UI_VOLUME = 0.4;

export const createExpoSounds = (): SoundOutput => {
  const players = new Map<SoundName, AudioPlayer>();
  return {
    play: (sound) => {
      let player = players.get(sound);
      if (!player) {
        player = createAudioPlayer(FILES[sound]);
        player.volume = UI_VOLUME;
        players.set(sound, player);
      }
      player.seekTo(0).catch(() => undefined);
      player.play();
    },
  };
};

const STYLES: Record<HapticStrength, Haptics.ImpactFeedbackStyle> = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
};

export const createExpoHaptics = (): HapticOutput => ({
  impact: (strength) => {
    Haptics.impactAsync(STYLES[strength]).catch(() => undefined);
  },
});
