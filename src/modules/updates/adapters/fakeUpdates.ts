// Doble de prueba del UpdatePort: la "red" la controla la prueba.
import { createUpdateStore } from '../application/updateStore';
import type { UpdatePort } from '../ports/updatePort';

export const createFakeUpdates = () => {
  const store = createUpdateStore();
  let available = false;
  let fails = false;
  const restarts: number[] = [];
  const updates: UpdatePort = {
    status: store.status,
    onStatusChange: store.subscribe,
    check: async () => {
      if (store.status() === 'pending_restart') return;
      if (!available) return store.send('none');
      store.send('found');
      store.send(fails ? 'failed' : 'downloaded');
    },
    applyAndRestart: async () => {
      if (store.status() !== 'pending_restart') return;
      restarts.push(Date.now());
      available = false;
      store.send('restarted');
    },
  };
  return {
    updates,
    restarts,
    /** Publica una versión nueva en el "servidor". */
    publish: () => {
      available = true;
    },
    failDownloads: (value: boolean) => {
      fails = value;
    },
  };
};
