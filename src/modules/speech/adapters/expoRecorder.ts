// RecorderPort sobre expo-audio (ADR 0003). En web usa MediaRecorder y necesita HTTPS.
// Una llamada, quitar el micrófono o mandar la app al fondo corta la grabación: se avisa
// con onInterrupted y el archivo a medias se borra.
import {
  AudioModule,
  getRecordingPermissionsAsync,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  type AudioRecorder,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { AppState } from 'react-native';

import { err, ok } from '../../../shared';
import type { MicPermission, RecorderPort, Recording } from '../ports/recorder';

const toPermission = (status: string): MicPermission =>
  status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';

/** Borra el archivo (móvil) o libera el blob (web). Si ya no existe, no pasa nada. */
const deleteRecording = (uri: string) => {
  try {
    if (uri.startsWith('blob:')) URL.revokeObjectURL(uri);
    else new File(uri).delete();
  } catch {
    // Ya borrado o no accesible: el sistema limpia la caché igualmente.
  }
};

const setRecordingMode = (allowsRecording: boolean) =>
  setAudioModeAsync({ allowsRecording, playsInSilentMode: true }).catch(() => undefined);

/** `makeRecorder` crea el grabador nativo la primera vez que hace falta (se inyecta en pruebas). */
export const createExpoRecorder = (
  // AudioModule es un objeto nativo: el linter no ve sus clases, TypeScript sí las comprueba.
  // eslint-disable-next-line import/namespace
  makeRecorder: () => AudioRecorder = () => new AudioModule.AudioRecorder({}),
): RecorderPort => {
  let native: AudioRecorder | null = null;
  let recording = false;
  let unwatch: (() => void) | null = null;
  const listeners = new Set<() => void>();

  const finish = async () => {
    recording = false;
    unwatch?.();
    unwatch = null;
    await setRecordingMode(false);
  };

  const interrupt = () => {
    if (!recording || !native) return;
    const current = native;
    void finish();
    void current
      .stop()
      .then(() => current.uri && deleteRecording(current.uri))
      .catch(() => undefined);
    listeners.forEach((cb) => cb());
  };

  const watch = (current: AudioRecorder) => {
    const status = current.addListener('recordingStatusUpdate', (s) => {
      if (s.hasError || s.mediaServicesDidReset) interrupt();
    });
    const app = AppState.addEventListener('change', (state) => {
      if (state !== 'active') interrupt();
    });
    return () => {
      status.remove();
      app.remove();
    };
  };

  return {
    permission: async () => toPermission(String((await getRecordingPermissionsAsync()).status)),

    start: async () => {
      if (recording) return err('busy');
      const current = await getRecordingPermissionsAsync();
      const granted = current.granted || (current.canAskAgain && (await requestRecordingPermissionsAsync()).granted);
      if (!granted) return err('denied');
      try {
        await setRecordingMode(true);
        native ??= makeRecorder();
        await native.prepareToRecordAsync(RecordingPresets.HIGH_QUALITY);
        native.record();
        recording = true;
        unwatch = watch(native);
        return ok(undefined);
      } catch {
        await finish();
        return err('busy');
      }
    },

    stop: async () => {
      if (!recording || !native) return err('interrupted');
      const current = native;
      try {
        const durationMs = current.getStatus().durationMillis;
        await current.stop();
        await finish();
        const uri = current.uri;
        return uri ? ok<Recording>({ uri, durationMs }) : err('interrupted');
      } catch {
        await finish();
        return err('interrupted');
      }
    },

    isRecording: () => recording,

    onInterrupted: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },

    discard: async (rec) => deleteRecording(rec.uri),
  };
};
