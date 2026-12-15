import { err, ok } from '../../../shared';
import { pickVoice } from '../domain/voice';
import { clampRate, type AudioPlayerPort } from '../ports/audioPlayer';

/** Doble de prueba: anota lo que se reproduce y con qué voz; `available` decide qué archivos "existen". */
export const createFakeAudioPlayer = (available: (file: string) => boolean = () => true, defaultVoice = 'kokoro-zf001') => {
  const played: { file: string; rate: number; voice?: string }[] = [];
  let playing = false;
  const player: AudioPlayerPort = {
    play: async (ref, { rate, voice }) => {
      const chosen = pickVoice(Object.keys(ref.durationsMs), voice, defaultVoice);
      if (chosen === null || !available(ref.file)) return err('missing_audio');
      playing = true;
      played.push({ file: ref.file, rate: clampRate(rate), voice: chosen });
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
