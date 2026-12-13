import { asInstant, toLocalDate, type Instant } from '../../../shared';
import type { ClockPort } from '../ports/clock';

/** Doble de prueba: reloj controlable para valores límite (medianoche, reloj atrasado). */
export type FixedClock = ClockPort & { set(instant: number): void; advance(ms: number): void };

export const createFixedClock = (start: number): FixedClock => {
  let current: Instant = asInstant(start);
  return {
    now: () => current,
    today: () => toLocalDate(current),
    set: (instant) => {
      current = asInstant(instant);
    },
    advance: (ms) => {
      current = asInstant(current + ms);
    },
  };
};
