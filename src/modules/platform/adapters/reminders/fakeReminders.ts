// Doble de prueba con el mismo comportamiento que el adaptador real.
import { addDays, err, ok } from '../../../../shared';
import type { ClockPort } from '../../ports/clock';
import { REMINDER_DAYS_AHEAD, type ReminderPort, type ReminderText } from '../../ports/reminder';

export const createFakeReminders = (clock: ClockPort, options: { supported?: boolean; permission?: boolean } = {}) => {
  const scheduled = new Map<string, { time: string; text: ReminderText }>();
  const reminders: ReminderPort = {
    isSupported: () => options.supported ?? true,
    schedule: async (time, text, opts) => {
      if (!(options.supported ?? true)) return err('unsupported');
      if (!(options.permission ?? true)) return err('permission_denied');
      scheduled.clear();
      const [hour = 0, minute = 0] = time.split(':').map(Number);
      for (let offset = opts?.fromTomorrow ? 1 : 0; offset < REMINDER_DAYS_AHEAD; offset++) {
        const date = addDays(clock.today(), offset);
        const [y = 0, m = 1, d = 1] = date.split('-').map(Number);
        if (new Date(y, m - 1, d, hour, minute).getTime() <= clock.now()) continue;
        scheduled.set(date, { time, text });
      }
      return ok(undefined);
    },
    skipToday: async () => {
      scheduled.delete(clock.today());
    },
    cancel: async () => scheduled.clear(),
  };
  return { reminders, scheduled };
};
