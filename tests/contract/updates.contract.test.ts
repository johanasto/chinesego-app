// Contrato de UpdatePort (T070): el adaptador de expo-updates (simulado) y el doble pasan
// por los mismos estados: al día → descargando → lista para reiniciar → al día.
import { createFakeUpdates } from '../../src/modules/updates/adapters/fakeUpdates';
import { createUpdates } from '../../src/modules/updates/adapters/updates';
import type { UpdatePort, UpdateStatus } from '../../src/modules/updates';

const mockServer = { available: false, fails: false, reloads: 0, enabled: true };

jest.mock('expo-updates', () => ({
  get isEnabled() {
    return mockServer.enabled;
  },
  checkForUpdateAsync: async () => ({ isAvailable: mockServer.available }),
  fetchUpdateAsync: async () => {
    if (mockServer.fails) throw new Error('sin conexión');
    return { isNew: true };
  },
  reloadAsync: async () => {
    mockServer.reloads += 1;
    mockServer.available = false;
  },
}));

type Harness = { updates: UpdatePort; publish(): void; failDownloads(v: boolean): void; restarts(): number };

const expo = (): Harness => {
  Object.assign(mockServer, { available: false, fails: false, reloads: 0, enabled: true });
  return {
    updates: createUpdates(),
    publish: () => {
      mockServer.available = true;
    },
    failDownloads: (v) => {
      mockServer.fails = v;
    },
    restarts: () => mockServer.reloads,
  };
};

const fake = (): Harness => {
  const f = createFakeUpdates();
  return { updates: f.updates, publish: f.publish, failDownloads: f.failDownloads, restarts: () => f.restarts.length };
};

describe.each([
  ['expo-updates', expo],
  ['doble de prueba', fake],
])('UpdatePort: %s', (_name, make) => {
  it('sin versión nueva sigue al día', async () => {
    const h = make();
    await h.updates.check();
    expect(h.updates.status()).toBe('up_to_date');
  });

  it('con versión nueva: descarga, avisa y espera al reinicio', async () => {
    const h = make();
    const seen: UpdateStatus[] = [];
    h.updates.onStatusChange((s) => seen.push(s));
    h.publish();
    await h.updates.check();
    expect(seen).toEqual(['downloading', 'pending_restart']);
    expect(h.restarts()).toBe(0); // nunca reinicia por su cuenta
  });

  it('si la descarga falla, vuelve a "al día" y se puede reintentar', async () => {
    const h = make();
    h.publish();
    h.failDownloads(true);
    await h.updates.check();
    expect(h.updates.status()).toBe('up_to_date');
    h.failDownloads(false);
    await h.updates.check();
    expect(h.updates.status()).toBe('pending_restart');
  });

  it('reiniciar solo hace algo si hay una versión lista', async () => {
    const h = make();
    await h.updates.applyAndRestart();
    expect(h.restarts()).toBe(0);
    h.publish();
    await h.updates.check();
    await h.updates.applyAndRestart();
    expect(h.restarts()).toBe(1);
  });

  it('dejar de escuchar funciona', async () => {
    const h = make();
    const listener = jest.fn();
    const stop = h.updates.onStatusChange(listener);
    stop();
    h.publish();
    await h.updates.check();
    expect(listener).not.toHaveBeenCalled();
  });
});

it('expo-updates desactivado (Expo Go o sin servidor configurado): no consulta y sigue al día', async () => {
  const h = expo();
  mockServer.enabled = false;
  h.publish();
  await h.updates.check();
  expect(h.updates.status()).toBe('up_to_date');
});
