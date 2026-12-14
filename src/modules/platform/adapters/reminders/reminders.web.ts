// Web: no hay notificaciones programadas sin servidor. La app muestra el plan dentro de
// la pantalla Hoy (degradación admitida por la spec, research R4).
import { err } from '../../../../shared';
import type { ClockPort } from '../../ports/clock';
import type { ReminderPort } from '../../ports/reminder';

export const createReminders = (_clock: ClockPort): ReminderPort => ({
  isSupported: () => false,
  schedule: async () => err('unsupported'),
  skipToday: async () => undefined,
  cancel: async () => undefined,
});
