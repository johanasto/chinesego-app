import type { AudioRef } from '../../curriculum';
import type { Result } from '../../../shared';

export type AudioError = 'missing_audio' | 'playback_failed';

/** Reproduce el audio de un ítem (ADR 0003, contracts/puertos.md). */
export interface AudioPlayerPort {
  /** `voice` es la voz elegida en Ajustes (null = la de por defecto); si el audio no existe en
   * ella, suena la de por defecto (RF-11.2). */
  play(ref: AudioRef, opts: { rate: number; voice: string | null }): Promise<Result<void, AudioError>>;
  /** Reproduce la grabación del estudiante (RF-07a), siempre a velocidad normal. */
  playRecording(uri: string): Promise<Result<void, AudioError>>;
  stop(): void;
  /** Los sonidos de interfaz se callan mientras suena audio de estudio (RNF-09). */
  isPlaying(): boolean;
}

/** Velocidad permitida por los ajustes (data-model.md §2). */
export const clampRate = (rate: number): number => Math.min(1.25, Math.max(0.5, rate));
