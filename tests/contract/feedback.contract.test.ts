// Contrato de FeedbackPort (T060): con salidas de expo-audio y expo-haptics (simuladas) y
// con el doble, los mismos momentos producen los mismos sonidos y vibraciones.
import { createExpoHaptics, createExpoSounds, UI_VOLUME } from '../../src/modules/design-system/feedback/expoFeedbackOutputs';
import { createFakeFeedback } from '../../src/modules/design-system/feedback/fakeFeedback';
import { createFeedback, type FeedbackPort } from '../../src/modules/design-system';

type MockPlayer = { source: unknown; volume: number; play: jest.Mock; seekTo: jest.Mock };
const mockOut = { players: [] as MockPlayer[], impacts: [] as string[], fail: false };

jest.mock('expo-audio', () => ({
  createAudioPlayer: (source: unknown) => {
    const player = {
      source,
      volume: 1,
      play: jest.fn(() => {
        if (mockOut.fail) throw new Error('sin audio');
      }),
      seekTo: jest.fn(async () => undefined),
    };
    mockOut.players.push(player);
    return player;
  },
}));
jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  impactAsync: async (style: string) => void mockOut.impacts.push(style),
}));

type Signals = { recording: boolean; study: boolean };
type Harness = { feedback: FeedbackPort; sounds: () => number; impacts: () => string[]; signals: Signals };

const contract = (name: string, make: () => Harness) =>
  describe(`FeedbackPort · ${name}`, () => {
    beforeEach(() => {
      Object.assign(mockOut, { players: [], impacts: [], fail: false });
    });

    it('un acierto suena y vibra suave; un error, nada', async () => {
      const h = make();
      h.feedback.cue('correct');
      h.feedback.cue('wrong');
      await Promise.resolve();
      expect(h.sounds()).toBe(1);
      expect(h.impacts()).toEqual(['light']);
    });

    it('mientras se graba o suena el estudio: silencio total (RNF-09)', async () => {
      const h = make();
      h.signals.recording = true;
      h.feedback.cue('seal');
      h.signals.recording = false;
      h.signals.study = true;
      h.feedback.cue('session_done');
      await Promise.resolve();
      expect(h.sounds()).toBe(0);
      expect(h.impacts()).toEqual([]);
    });

    it('los interruptores de Ajustes son independientes', async () => {
      const h = make();
      h.feedback.configure({ uiSounds: false, haptics: true });
      h.feedback.cue('seal');
      h.feedback.configure({ uiSounds: true, haptics: false });
      h.feedback.cue('seal');
      await Promise.resolve();
      expect(h.sounds()).toBe(1);
      expect(h.impacts()).toEqual(['medium']);
    });
  });

contract('expo-audio + expo-haptics', () => {
  const signals = { recording: false, study: false };
  const feedback = createFeedback({
    sounds: createExpoSounds(),
    haptics: createExpoHaptics(),
    signals: { recording: () => signals.recording, studyAudioPlaying: () => signals.study, silentMode: () => false },
  });
  return {
    feedback,
    signals,
    sounds: () => mockOut.players.reduce((n, p) => n + p.play.mock.calls.length, 0),
    impacts: () => mockOut.impacts,
  };
});

contract('doble', () => {
  const signals = { recording: false, study: false };
  const fake = createFakeFeedback({ recording: () => signals.recording, studyAudioPlaying: () => signals.study });
  return { feedback: fake.feedback, signals, sounds: () => fake.sounds.length, impacts: () => fake.haptics };
});

describe('expo-audio · detalles', () => {
  beforeEach(() => {
    Object.assign(mockOut, { players: [], impacts: [], fail: false });
  });

  it('cada sonido se prepara una vez, a volumen de interfaz, y vuelve al principio al repetirse', () => {
    const sounds = createExpoSounds();
    sounds.play('pincel');
    sounds.play('pincel');
    sounds.play('madera');
    expect(mockOut.players).toHaveLength(2);
    expect(mockOut.players.every((p) => p.volume === UI_VOLUME)).toBe(true);
    expect(mockOut.players[0]?.seekTo).toHaveBeenCalledWith(0);
    expect(mockOut.players[0]?.play).toHaveBeenCalledTimes(2);
  });

  it('si el audio falla, la app sigue (nunca lanza)', () => {
    mockOut.fail = true;
    const feedback = createFeedback({
      sounds: createExpoSounds(),
      haptics: createExpoHaptics(),
      signals: { recording: () => false, studyAudioPlaying: () => false, silentMode: () => false },
    });
    expect(() => feedback.cue('correct')).not.toThrow();
  });
});
