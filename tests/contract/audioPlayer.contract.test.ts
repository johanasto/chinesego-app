// Contrato de AudioPlayerPort (T033): el adaptador de expo-audio y el doble se comportan igual.
import { createExpoAudioPlayer } from '../../src/modules/speech/adapters/expoAudioPlayer';
import { createFakeAudioPlayer } from '../../src/modules/speech/adapters/fakeAudioPlayer';
import type { AudioRef } from '../../src/modules/curriculum';
import type { AudioPlayerPort } from '../../src/modules/speech';

const ref = (file: string): AudioRef => ({ file, durationMs: 800, voice: 'melo-zh', synthetic: true });

const players: { play: jest.Mock; pause: jest.Mock; remove: jest.Mock; setPlaybackRate: jest.Mock; playing: boolean }[] = [];
jest.mock('expo-audio', () => ({
  createAudioPlayer: () => {
    const p = { play: jest.fn(), pause: jest.fn(), remove: jest.fn(), setPlaybackRate: jest.fn(), playing: true };
    players.push(p);
    return p;
  },
}));

const contract = (name: string, make: () => AudioPlayerPort) =>
  describe(`AudioPlayerPort · ${name}`, () => {
    it('reproduce un audio existente y lo indica; parar lo detiene', async () => {
      const audio = make();
      expect(audio.isPlaying()).toBe(false);
      expect(await audio.play(ref('audio/w0001.opus'), { rate: 1 })).toEqual({ ok: true, value: undefined });
      expect(audio.isPlaying()).toBe(true);
      audio.stop();
      expect(audio.isPlaying()).toBe(false);
    });
    it('un audio que no está devuelve missing_audio (no rompe) y no suena', async () => {
      const audio = make();
      expect(await audio.play(ref('falta.opus'), { rate: 1 })).toEqual({ ok: false, error: 'missing_audio' });
      expect(audio.isPlaying()).toBe(false);
    });
    it('reproduce la grabación del estudiante (RF-07a)', async () => {
      const audio = make();
      expect(await audio.playRecording('file:///cache/grabacion-1.m4a')).toEqual({ ok: true, value: undefined });
      expect(audio.isPlaying()).toBe(true);
    });
    it('parar sin nada sonando no falla', () => {
      expect(() => make().stop()).not.toThrow();
    });
  });

const exists = (file: string) => file !== 'falta.opus';
contract('expo-audio', () => createExpoAudioPlayer((file) => (exists(file) ? { uri: file } : null)));
contract('doble', () => createFakeAudioPlayer(exists).player);

describe('expo-audio · detalles', () => {
  beforeEach(() => {
    players.length = 0;
  });

  it('limita la velocidad a 0,5–1,25 y corta el audio anterior al tocar otro', async () => {
    const audio = createExpoAudioPlayer((file) => ({ uri: file }));
    await audio.play(ref('a'), { rate: 3 });
    await audio.play(ref('b'), { rate: 0.1 });
    expect(players[0]?.setPlaybackRate).toHaveBeenCalledWith(1.25);
    expect(players[0]?.remove).toHaveBeenCalled();
    expect(players[1]?.setPlaybackRate).toHaveBeenCalledWith(0.5);
    audio.stop();
    expect(players[1]?.remove).toHaveBeenCalled();
  });

  it('la grabación siempre suena a velocidad normal', async () => {
    await createExpoAudioPlayer(() => null).playRecording('file:///cache/grabacion-1.m4a');
    expect(players[0]?.setPlaybackRate).toHaveBeenCalledWith(1);
  });
});
