import type { Instant, LocalDate } from '../../../shared';

/** Única fuente de la hora. El dominio nunca llama a Date.now() (contracts/puertos.md). */
export interface ClockPort {
  now(): Instant;
  today(): LocalDate;
}

export interface IdPort {
  newId(): string;
}
