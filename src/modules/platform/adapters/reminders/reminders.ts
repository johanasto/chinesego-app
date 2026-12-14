// ReminderPort en Android/iOS con expo-notifications (research R4).
// - El canal se crea ANTES de pedir permiso (en Android 13+ el permiso no aparece sin canal).
// - Se programan avisos de fecha concreta para los próximos 14 días, con la fecha en el
//   identificador: "saltar hoy" cancela solo el de hoy, aunque la app se haya reiniciado.
// - Entrega aproximada: sin alarmas exactas (en Android 14+ están negadas por defecto).
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { addDays, err, ok } from '../../../../shared';
import type { ClockPort } from '../../ports/clock';
import { REMINDER_DAYS_AHEAD, REMINDER_ID_PREFIX, type ReminderPort } from '../../ports/reminder';

const CHANNEL = 'recordatorio-diario';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

const ensurePermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Recordatorio diario',
      // eslint-disable-next-line import/namespace -- el linter resuelve la versión web del paquete, que no lo exporta
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
};

const cancelOurs = async (onlyId?: string) => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => (onlyId ? n.identifier === onlyId : n.identifier.startsWith(REMINDER_ID_PREFIX)))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
};

export const createReminders = (clock: ClockPort): ReminderPort => ({
  isSupported: () => true,

  schedule: async (time, text, options) => {
    if (!(await ensurePermission())) return err('permission_denied');
    await cancelOurs();
    const [hour = 0, minute = 0] = time.split(':').map(Number);
    const today = clock.today();
    for (let offset = options?.fromTomorrow ? 1 : 0; offset < REMINDER_DAYS_AHEAD; offset++) {
      const date = addDays(today, offset);
      const [y = 0, m = 1, d = 1] = date.split('-').map(Number);
      const when = new Date(y, m - 1, d, hour, minute).getTime();
      if (when <= clock.now()) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `${REMINDER_ID_PREFIX}${date}`,
        content: { title: text.title, body: text.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
      });
    }
    return ok(undefined);
  },

  skipToday: async () => cancelOurs(`${REMINDER_ID_PREFIX}${clock.today()}`),

  cancel: async () => cancelOurs(),
});
