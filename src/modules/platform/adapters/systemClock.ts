import { asInstant, toLocalDate } from '../../../shared';
import type { ClockPort } from '../ports/clock';

export const systemClock: ClockPort = {
  now: () => asInstant(Date.now()),
  today: () => toLocalDate(Date.now()),
};
