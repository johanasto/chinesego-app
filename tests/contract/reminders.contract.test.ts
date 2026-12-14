// Contrato de ReminderPort (T047): el adaptador nativo (expo-notifications simulado) y el
// doble se comportan igual. La web, aparte: no soportado.
import { createFakeReminders } from '../../src/modules/platform/adapters/reminders/fakeReminders';
// El linter resuelve ambos al archivo .web (como Metro en web); Jest resuelve el nativo.
// eslint-disable-next-line import/no-duplicates
import { createReminders as createNative } from '../../src/modules/platform/adapters/reminders/reminders';
// eslint-disable-next-line import/no-duplicates
import { createReminders as createWeb } from '../../src/modules/platform/adapters/reminders/reminders.web';
import { createFixedClock } from '../../src/modules/platform/adapters/fixedClock';
import type { ReminderPort } from '../../src/modules/platform';

type Scheduled = { identifier: string; date: number };
const store: { scheduled: Scheduled[]; granted: boolean; canAskAgain: boolean; channels: string[] } = {
  scheduled: [],
  granted: true,
  canAskAgain: true,
  channels: [],
};

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationChannelAsync: async (id: string) => void store.channels.push(id),
  getPermissionsAsync: async () => ({ granted: false, canAskAgain: store.canAskAgain }),
  requestPermissionsAsync: async () => ({ granted: store.granted }),
  getAllScheduledNotificationsAsync: async () => store.scheduled.map((s) => ({ identifier: s.identifier })),
  cancelScheduledNotificationAsync: async (id: string) => {
    store.scheduled = store.scheduled.filter((s) => s.identifier !== id);
  },
  scheduleNotificationAsync: async (req: { identifier: string; trigger: { date: number } }) => {
    store.scheduled.push({ identifier: req.identifier, date: req.trigger.date });
    return req.identifier;
  },
}));
jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));

const text = { title: 'Tu rato de mandarín', body: 'Después de almorzar, en la cocina.' };
const NOON = new Date(2026, 11, 14, 12, 0).getTime();

type Harness = { reminders: ReminderPort; dates: () => string[] };

const contract = (name: string, make: (permission: boolean) => Harness) =>
  describe(`ReminderPort · ${name}`, () => {
    beforeEach(() => {
      store.scheduled = [];
      store.granted = true;
      store.canAskAgain = true;
      store.channels = [];
    });

    it('programa los próximos 14 días; si la hora de hoy ya pasó, empieza mañana', async () => {
      const h = make(true);
      expect(await h.reminders.schedule('14:00', text)).toEqual({ ok: true, value: undefined });
      expect(h.dates()).toHaveLength(14);
      expect(h.dates()[0]).toBe('2026-12-14');
      await h.reminders.schedule('09:00', text);
      expect(h.dates()[0]).toBe('2026-12-15');
      expect(h.dates()).toHaveLength(13);
    });

    it('programar otra vez sustituye (no duplica)', async () => {
      const h = make(true);
      await h.reminders.schedule('14:00', text);
      await h.reminders.schedule('15:00', text);
      expect(h.dates()).toHaveLength(14);
    });

    it('saltar hoy quita solo el de hoy (RF-18.1)', async () => {
      const h = make(true);
      await h.reminders.schedule('14:00', text);
      await h.reminders.skipToday();
      expect(h.dates()).toHaveLength(13);
      expect(h.dates()).not.toContain('2026-12-14');
    });

    it('fromTomorrow no programa hoy', async () => {
      const h = make(true);
      await h.reminders.schedule('14:00', text, { fromTomorrow: true });
      expect(h.dates()[0]).toBe('2026-12-15');
    });

    it('sin permiso devuelve permission_denied y no programa nada', async () => {
      const h = make(false);
      expect(await h.reminders.schedule('14:00', text)).toEqual({ ok: false, error: 'permission_denied' });
      expect(h.dates()).toEqual([]);
    });

    it('cancelar lo quita todo', async () => {
      const h = make(true);
      await h.reminders.schedule('14:00', text);
      await h.reminders.cancel();
      expect(h.dates()).toEqual([]);
    });
  });

contract('expo-notifications', (permission) => {
  store.granted = permission;
  return {
    reminders: createNative(createFixedClock(NOON)),
    dates: () => store.scheduled.map((s) => s.identifier.replace('mdc-recordatorio-', '')).sort(),
  };
});

contract('doble', (permission) => {
  const fake = createFakeReminders(createFixedClock(NOON), { permission });
  return { reminders: fake.reminders, dates: () => [...fake.scheduled.keys()].sort() };
});

describe('ReminderPort · detalles', () => {
  it('Android: crea el canal antes de pedir permiso', async () => {
    store.channels = [];
    await createNative(createFixedClock(NOON)).schedule('14:00', text);
    expect(store.channels).toEqual(['recordatorio-diario']);
  });

  it('si el sistema ya no deja preguntar, no insiste', async () => {
    store.canAskAgain = false;
    store.granted = true;
    expect(await createNative(createFixedClock(NOON)).schedule('14:00', text)).toEqual({ ok: false, error: 'permission_denied' });
  });

  it('web: no soportado, sin romper', async () => {
    const web = createWeb(createFixedClock(NOON));
    expect(web.isSupported()).toBe(false);
    expect(await web.schedule('14:00', text)).toEqual({ ok: false, error: 'unsupported' });
    await expect(web.skipToday()).resolves.toBeUndefined();
    await expect(web.cancel()).resolves.toBeUndefined();
  });
});
