import type { Result, Unsubscribe } from '../../../shared';

export type MicPermission = 'granted' | 'denied' | 'undetermined';

/**
 * - denied: sin permiso de micrófono (la actividad se degrada, RF-07a.2).
 * - busy: ya graba, o el micrófono no se pudo abrir (otra app, web sin HTTPS).
 * - interrupted: no hay grabación que entregar (llamada, app en segundo plano, fallo al parar).
 */
export type RecorderError = 'denied' | 'busy' | 'interrupted';

/** Grabación temporal del estudiante. No se guarda en la base de datos (data-model §8). */
export type Recording = { readonly uri: string; readonly durationMs: number };

/** Graba la voz del estudiante para compararla con el modelo (RF-07a, contracts/puertos.md). */
export interface RecorderPort {
  permission(): Promise<MicPermission>;
  /** Pide permiso si aún no se preguntó. */
  start(): Promise<Result<void, RecorderError>>;
  stop(): Promise<Result<Recording, RecorderError>>;
  isRecording(): boolean;
  /** Avisa si el sistema corta la grabación en curso; lo grabado se pierde. */
  onInterrupted(cb: () => void): Unsubscribe;
  /** RF-07a.1: borra la grabación al terminar la actividad. Nunca falla. */
  discard(recording: Recording): Promise<void>;
}
