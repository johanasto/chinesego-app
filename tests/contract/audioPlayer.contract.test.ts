// Contrato de AudioPlayerPort (T033): el adaptador de expo-audio y el doble se comportan igual.
import { createExpoAudioPlayer } from '../../src/modules/speech/adapters/expoAudioPlayer';
import { createFakeAudioPlayer } from '../../src/modules/speech/adapters/fakeAudioPlayer';
import type { AudioRef } from '../../src/modules/curriculum';
import type { AudioPlayerPort } from '../../src/modules/speech';

const ref = (file: string, voices: string[] = ['kokoro-zf001', 'melo-zh']): AudioRef => ({
  file,
  durationsMs: Object.fromEntries(voices.map((v) => [v, 800])),
  synthetic: true,
});
const DEFAULT_VOICE = 'kokoro-zf001';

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
      expect(await audio.play(ref('audio/w0001.opus'), { rate: 1, voice: null })).toEqual({ ok: true, value: undefined });
      expect(audio.isPlaying()).toBe(true);
      audio.stop();
      expect(audio.isPlaying()).toBe(false);
    });
    it('un audio que no está devuelve missing_audio (no rompe) y no suena', async () => {
      const audio = make();
      expect(await audio.play(ref('falta.opus'), { rate: 1, voice: null })).toEqual({ ok: false, error: 'missing_audio' });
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
    it('un audio sin ninguna voz devuelve missing_audio', async () => {
      expect(await make().play(ref('audio/w0001.opus', []), { rate: 1, voice: null })).toEqual({ ok: false, error: 'missing_audio' });
    });
  });

const exists = (file: string) => file !== 'falta.opus';
contract('expo-audio', () => createExpoAudioPlayer((file) => (exists(file) ? { uri: file } : null), DEFAULT_VOICE));
contract('doble', () => createFakeAudioPlayer(exists).player);

describe('voz elegida (RF-11.2)', () => {
  it('el adaptador pide el archivo de la voz elegida y, si no la tiene, el de la voz por defecto', async () => {
    const resolve = jest.fn((file: string, voice: string) => ({ uri: `${voice}/${file}` }));
    const audio = createExpoAudioPlayer(resolve, DEFAULT_VOICE);
    await audio.play(ref('audio/w0001.opus'), { rate: 1, voice: 'melo-zh' });
    await audio.play(ref('audio/w0002.opus'), { rate: 1, voice: 'kokoro-yunjian' });
    await audio.play(ref('audio/w0003.opus'), { rate: 1, voice: null });
    expect(resolve.mock.calls).toEqual([
      ['audio/w0001.opus', 'melo-zh'],
      ['audio/w0002.opus', DEFAULT_VOICE],
      ['audio/w0003.opus', DEFAULT_VOICE],
    ]);
  });

  it('el doble anota la voz que sonó', async () => {
    const fake = createFakeAudioPlayer();
    await fake.player.play(ref('audio/w0001.opus'), { rate: 1, voice: 'melo-zh' });
    await fake.player.play(ref('audio/w0002.opus', ['melo-zh']), { rate: 1, voice: null });
    expect(fake.played).toEqual([
      { file: 'audio/w0001.opus', rate: 1, voice: 'melo-zh' },
      { file: 'audio/w0002.opus', rate: 1, voice: 'melo-zh' },
    ]);
  });
});

describe('expo-audio · detalles', () => {
  beforeEach(() => {
    players.length = 0;
  });

  it('limita la velocidad a 0,5–1,25 y corta el audio anterior al tocar otro', async () => {
    const audio = createExpoAudioPlayer((file) => ({ uri: file }), DEFAULT_VOICE);
    await audio.play(ref('a'), { rate: 3, voice: null });
    await audio.play(ref('b'), { rate: 0.1, voice: null });
    expect(players[0]?.setPlaybackRate).toHaveBeenCalledWith(1.25);
    expect(players[0]?.remove).toHaveBeenCalled();
    expect(players[1]?.setPlaybackRate).toHaveBeenCalledWith(0.5);
    audio.stop();
    expect(players[1]?.remove).toHaveBeenCalled();
  });

  it('la grabación siempre suena a velocidad normal', async () => {
    await createExpoAudioPlayer(() => null, DEFAULT_VOICE).playRecording('file:///cache/grabacion-1.m4a');
    expect(players[0]?.setPlaybackRate).toHaveBeenCalledWith(1);
  });
});
