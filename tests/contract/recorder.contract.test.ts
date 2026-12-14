// Contrato de RecorderPort (T051): el adaptador de expo-audio (simulado) y el doble se
// comportan igual. Permiso, grabar, parar, interrupción y descarte (RF-07a, RF-07a.1, RF-07a.2).
import { createExpoRecorder } from '../../src/modules/speech/adapters/expoRecorder';
import { createFakeRecorder } from '../../src/modules/speech/adapters/fakeRecorder';
import type { MicPermission, RecorderPort } from '../../src/modules/speech';

type StatusListener = (s: { hasError: boolean; mediaServicesDidReset?: boolean }) => void;

const mockMic = {
  status: 'granted' as MicPermission,
  /** Lo que responde el usuario si se le pregunta. */
  accepts: true,
  modes: [] as boolean[],
  deleted: [] as string[],
  appListeners: [] as ((state: string) => void)[],
  prepareFails: false,
};

jest.mock('expo-audio', () => ({
  AudioModule: { AudioRecorder: jest.fn() },
  RecordingPresets: { HIGH_QUALITY: {} },
  getRecordingPermissionsAsync: async () => ({
    status: mockMic.status,
    granted: mockMic.status === 'granted',
    canAskAgain: mockMic.status === 'undetermined',
  }),
  requestRecordingPermissionsAsync: async () => {
    mockMic.status = mockMic.accepts ? 'granted' : 'denied';
    return { granted: mockMic.accepts };
  },
  setAudioModeAsync: async (mode: { allowsRecording: boolean }) => void mockMic.modes.push(mode.allowsRecording),
}));
jest.mock('expo-file-system', () => ({
  File: function MockFile(this: { delete: () => void }, uri: string) {
    this.delete = () => void mockMic.deleted.push(uri);
  },
}));
jest.mock('react-native', () => ({
  AppState: {
    addEventListener: (_: string, cb: (state: string) => void) => {
      mockMic.appListeners.push(cb);
      return { remove: () => (mockMic.appListeners = mockMic.appListeners.filter((l) => l !== cb)) };
    },
  },
}));

/** Grabador nativo simulado: cada grabación deja un archivo nuevo. */
const makeNative = () => {
  let take = 0;
  const statusListeners: StatusListener[] = [];
  const native = {
    uri: null as string | null,
    prepareToRecordAsync: async () => {
      if (mockMic.prepareFails) throw new Error('micrófono ocupado');
      take += 1;
    },
    record: jest.fn(),
    stop: async () => {
      native.uri = `file:///cache/grabacion-${take}.m4a`;
    },
    getStatus: () => ({ durationMillis: 1500 }),
    addListener: (_: string, cb: StatusListener) => {
      statusListeners.push(cb);
      return { remove: () => statusListeners.splice(statusListeners.indexOf(cb), 1) };
    },
  };
  return { native, emit: (s: Parameters<StatusListener>[0]) => [...statusListeners].forEach((l) => l(s)) };
};

type Harness = { recorder: RecorderPort; interrupt: () => void };

const contract = (name: string, make: (permission: MicPermission) => Harness) =>
  describe(`RecorderPort · ${name}`, () => {
    beforeEach(() => {
      Object.assign(mockMic, { status: 'granted', accepts: true, modes: [], deleted: [], appListeners: [], prepareFails: false });
    });

    it('graba, para y entrega la grabación', async () => {
      const { recorder } = make('granted');
      expect(recorder.isRecording()).toBe(false);
      expect(await recorder.start()).toEqual({ ok: true, value: undefined });
      expect(recorder.isRecording()).toBe(true);
      const result = await recorder.stop();
      expect(result.ok && result.value.durationMs).toBe(1500);
      expect(result.ok && result.value.uri.length).toBeGreaterThan(0);
      expect(recorder.isRecording()).toBe(false);
    });

    it('grabar dos veces seguidas da busy', async () => {
      const { recorder } = make('granted');
      await recorder.start();
      expect(await recorder.start()).toEqual({ ok: false, error: 'busy' });
    });

    it('parar sin grabar da interrupted', async () => {
      expect(await make('granted').recorder.stop()).toEqual({ ok: false, error: 'interrupted' });
    });

    it('permiso sin preguntar: lo pide y graba si el usuario acepta', async () => {
      const { recorder } = make('undetermined');
      expect(await recorder.permission()).toBe('undetermined');
      expect((await recorder.start()).ok).toBe(true);
      expect(await recorder.permission()).toBe('granted');
    });

    it('permiso negado: denied y no graba (RF-07a.2)', async () => {
      const { recorder } = make('denied');
      expect(await recorder.permission()).toBe('denied');
      expect(await recorder.start()).toEqual({ ok: false, error: 'denied' });
      expect(recorder.isRecording()).toBe(false);
    });

    it('una interrupción avisa, deja de grabar y ya no hay grabación que parar', async () => {
      const { recorder, interrupt } = make('granted');
      const heard = jest.fn();
      const unsubscribe = recorder.onInterrupted(heard);
      await recorder.start();
      interrupt();
      expect(heard).toHaveBeenCalledTimes(1);
      expect(recorder.isRecording()).toBe(false);
      expect(await recorder.stop()).toEqual({ ok: false, error: 'interrupted' });
      unsubscribe();
      await recorder.start();
      interrupt();
      expect(heard).toHaveBeenCalledTimes(1);
    });

    it('descartar nunca falla, ni dos veces', async () => {
      const { recorder } = make('granted');
      await recorder.start();
      const result = await recorder.stop();
      if (!result.ok) throw new Error('debía grabar');
      await expect(recorder.discard(result.value)).resolves.toBeUndefined();
      await expect(recorder.discard(result.value)).resolves.toBeUndefined();
    });
  });

contract('expo-audio', (permission) => {
  mockMic.status = permission;
  const { native, emit } = makeNative();
  return { recorder: createExpoRecorder(() => native as never), interrupt: () => emit({ hasError: true }) };
});

contract('doble', (permission) => {
  const fake = createFakeRecorder({ permission });
  return { recorder: fake.recorder, interrupt: fake.interrupt };
});

describe('expo-audio · detalles', () => {
  beforeEach(() => {
    Object.assign(mockMic, { status: 'granted', accepts: true, modes: [], deleted: [], appListeners: [], prepareFails: false });
  });

  it('activa el modo grabación al empezar y lo apaga al parar (si no, el altavoz suena bajo en iOS)', async () => {
    const recorder = createExpoRecorder(() => makeNative().native as never);
    await recorder.start();
    await recorder.stop();
    expect(mockMic.modes).toEqual([true, false]);
  });

  it('el usuario dice que no al permiso: denied', async () => {
    mockMic.accepts = false;
    const recorder = createExpoRecorder(() => makeNative().native as never);
    mockMic.status = 'undetermined';
    expect(await recorder.start()).toEqual({ ok: false, error: 'denied' });
  });

  it('micrófono ocupado o web sin HTTPS: busy, sin quedar a medias', async () => {
    mockMic.prepareFails = true;
    const recorder = createExpoRecorder(() => makeNative().native as never);
    expect(await recorder.start()).toEqual({ ok: false, error: 'busy' });
    expect(recorder.isRecording()).toBe(false);
    expect(mockMic.modes).toEqual([true, false]);
  });

  it('mandar la app al fondo corta la grabación y borra el archivo a medias', async () => {
    const recorder = createExpoRecorder(() => makeNative().native as never);
    const heard = jest.fn();
    recorder.onInterrupted(heard);
    await recorder.start();
    mockMic.appListeners.forEach((l) => l('background'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(heard).toHaveBeenCalled();
    expect(mockMic.deleted).toEqual(['file:///cache/grabacion-1.m4a']);
    expect(mockMic.appListeners).toEqual([]);
  });

  it('descartar borra el archivo en el móvil y libera el blob en la web', async () => {
    const revoke = jest.fn();
    Object.assign(URL, { revokeObjectURL: revoke });
    const recorder = createExpoRecorder(() => makeNative().native as never);
    await recorder.discard({ uri: 'file:///cache/grabacion-9.m4a', durationMs: 1 });
    await recorder.discard({ uri: 'blob:http://localhost/abc', durationMs: 1 });
    expect(mockMic.deleted).toEqual(['file:///cache/grabacion-9.m4a']);
    expect(revoke).toHaveBeenCalledWith('blob:http://localhost/abc');
  });
});
