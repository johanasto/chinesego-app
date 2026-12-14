// Doble de prueba con el mismo comportamiento que el adaptador de expo-audio.
import { err, ok } from '../../../shared';
import type { MicPermission, RecorderPort } from '../ports/recorder';

/** `permission`: estado inicial; "undetermined" se convierte en "granted" al pedirlo (el usuario acepta). */
export const createFakeRecorder = (options: { permission?: MicPermission; durationMs?: number } = {}) => {
  let permission: MicPermission = options.permission ?? 'granted';
  let recording = false;
  let count = 0;
  const listeners = new Set<() => void>();
  const discarded: string[] = [];

  const recorder: RecorderPort = {
    permission: async () => permission,
    start: async () => {
      if (recording) return err('busy');
      if (permission === 'undetermined') permission = 'granted';
      if (permission === 'denied') return err('denied');
      recording = true;
      return ok(undefined);
    },
    stop: async () => {
      if (!recording) return err('interrupted');
      recording = false;
      count += 1;
      return ok({ uri: `fake://grabacion-${count}`, durationMs: options.durationMs ?? 1500 });
    },
    isRecording: () => recording,
    onInterrupted: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    discard: async (rec) => {
      discarded.push(rec.uri);
    },
  };

  /** Simula una llamada entrante mientras graba. */
  const interrupt = () => {
    if (!recording) return;
    recording = false;
    listeners.forEach((cb) => cb());
  };

  return { recorder, interrupt, discarded };
};
