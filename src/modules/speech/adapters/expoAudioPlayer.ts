// AudioPlayerPort sobre expo-audio. Un solo reproductor: tocar otro audio corta el anterior.
import { createAudioPlayer, type AudioPlayer, type AudioSource } from 'expo-audio';

import { err, ok } from '../../../shared';
import { clampRate, type AudioPlayerPort } from '../ports/audioPlayer';

/** Traduce la ruta del paquete a un recurso reproducible; null si no está en el dispositivo. */
export type AudioResolver = (file: string) => AudioSource | null;

export const createExpoAudioPlayer = (resolve: AudioResolver): AudioPlayerPort => {
  let current: AudioPlayer | null = null;
  const stop = () => {
    current?.pause();
    current?.remove();
    current = null;
  };
  const start = (source: AudioSource, rate: number) => {
    try {
      stop();
      current = createAudioPlayer(source);
      current.setPlaybackRate(clampRate(rate));
      current.play();
      return ok(undefined);
    } catch {
      stop();
      return err('playback_failed' as const);
    }
  };
  return {
    play: async (ref, { rate }) => {
      const source = resolve(ref.file);
      return source ? start(source, rate) : err('missing_audio');
    },
    playRecording: async (uri) => start({ uri }, 1),
    stop,
    isPlaying: () => current?.playing ?? false,
  };
};
