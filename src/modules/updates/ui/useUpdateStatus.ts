import { useSyncExternalStore } from 'react';

import type { UpdateStatus } from '../domain/updateStatus';
import type { UpdatePort } from '../ports/updatePort';

export const useUpdateStatus = (updates: UpdatePort): UpdateStatus =>
  useSyncExternalStore(updates.onStatusChange, updates.status, updates.status);

/** RF-17c: el estado, en palabras, para Ajustes. */
export const UPDATE_STATUS_TEXT: Record<UpdateStatus, string> = {
  up_to_date: 'Al día.',
  downloading: 'Descargando una versión nueva…',
  pending_restart: 'Hay una versión nueva lista: se usará al reiniciar.',
};
