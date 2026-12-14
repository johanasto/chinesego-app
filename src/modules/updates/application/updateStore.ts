// Guarda el estado de actualización y avisa a quien escucha. Lo usan los adaptadores.
import { nextUpdateStatus, type UpdateEvent, type UpdateStatus } from '../domain/updateStatus';

export type UpdateStore = {
  status(): UpdateStatus;
  send(event: UpdateEvent): void;
  subscribe(listener: (status: UpdateStatus) => void): () => void;
};

export const createUpdateStore = (initial: UpdateStatus = 'up_to_date'): UpdateStore => {
  let status = initial;
  const listeners = new Set<(status: UpdateStatus) => void>();
  return {
    status: () => status,
    send: (event) => {
      const next = nextUpdateStatus(status, event);
      if (next === status) return;
      status = next;
      for (const listener of [...listeners]) listener(status);
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
