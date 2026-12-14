// Estados de la grabación en una actividad de producción (US5, data-model):
//   idle → recording → recorded → playing ⇄ recorded → discarded
//   recording --interrupción--> idle      (llamada, app en segundo plano…)
//   cualquiera --permiso negado--> unavailable  (se degrada a "repite y evalúate", RF-07a.2)
// Una transición no válida deja el estado como estaba: un toque de más nunca rompe nada.

export type RecordingState = 'unavailable' | 'idle' | 'recording' | 'recorded' | 'playing' | 'discarded';

export type RecordingEvent =
  | 'start'
  | 'stop'
  | 'interrupt'
  | 'play'
  | 'playbackEnded'
  | 'discard'
  | 'permissionDenied';

const TRANSITIONS: Readonly<Record<RecordingState, Partial<Record<RecordingEvent, RecordingState>>>> = {
  unavailable: {},
  idle: { start: 'recording', discard: 'discarded' },
  recording: { stop: 'recorded', interrupt: 'idle' },
  // Grabar otra vez sustituye la grabación anterior.
  recorded: { play: 'playing', start: 'recording', discard: 'discarded' },
  playing: { playbackEnded: 'recorded', interrupt: 'recorded', discard: 'discarded' },
  discarded: {},
};

export const nextRecordingState = (state: RecordingState, event: RecordingEvent): RecordingState => {
  if (event === 'permissionDenied') return state === 'discarded' ? state : 'unavailable';
  return TRANSITIONS[state][event] ?? state;
};

/** ¿Hay una grabación que se pueda escuchar? */
export const hasRecording = (state: RecordingState): boolean => state === 'recorded' || state === 'playing';
