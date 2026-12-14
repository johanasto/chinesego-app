import { err, ok } from '../../../shared';
import { clampRate, type AudioPlayerPort } from '../ports/audioPlayer';

/** Doble de prueba: anota lo que se reproduce; `available` decide qué archivos "existen". */
export const createFakeAudioPlayer = (available: (file: string) => boolean = () => true) => {
  const played: { file: string; rate: number }[] = [];
  let playing = false;
  const player: AudioPlayerPort = {
    play: async (ref, { rate }) => {
      if (!available(ref.file)) return err('missing_audio');
      playing = true;
      played.push({ file: ref.file, rate: clampRate(rate) });
      return ok(undefined);
    },
    playRecording: async (uri) => {
      playing = true;
      played.push({ file: uri, rate: 1 });
      return ok(undefined);
    },
    stop: () => {
      playing = false;
    },
    isPlaying: () => playing,
  };
  return { player, played };
};
