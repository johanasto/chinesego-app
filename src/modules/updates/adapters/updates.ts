// UpdatePort en Android con EAS Update (ADR 0004). En Expo Go o sin `updates.url`
// configurado, expo-updates está desactivado y la app se queda "al día".
import * as Updates from 'expo-updates';

import { createUpdateStore } from '../application/updateStore';
import type { UpdatePort } from '../ports/updatePort';

export const createUpdates = (): UpdatePort => {
  const store = createUpdateStore();
  let checking = false;
  return {
    status: store.status,
    onStatusChange: store.subscribe,
    check: async () => {
      if (!Updates.isEnabled || checking || store.status() === 'pending_restart') return;
      checking = true;
      try {
        const result = await Updates.checkForUpdateAsync();
        if (!result.isAvailable) {
          store.send('none');
          return;
        }
        store.send('found');
        const fetched = await Updates.fetchUpdateAsync();
        store.send(fetched.isNew ? 'downloaded' : 'failed');
      } catch {
        store.send('failed'); // sin conexión o servidor caído: se reintenta en la próxima apertura
      } finally {
        checking = false;
      }
    },
    applyAndRestart: async () => {
      if (store.status() !== 'pending_restart') return;
      await Updates.reloadAsync();
    },
  };
};
