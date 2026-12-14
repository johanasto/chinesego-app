// Estado de actualización (data-model.md §7): up_to_date → downloading → pending_restart
// → up_to_date (al reiniciar). Igual en Android (expo-updates) y en la web (service worker).
export type UpdateStatus = 'up_to_date' | 'downloading' | 'pending_restart';

/** found: hay versión nueva · none: no la hay · downloaded / failed: fin de la descarga. */
export type UpdateEvent = 'found' | 'none' | 'downloaded' | 'failed' | 'restarted';

export const nextUpdateStatus = (status: UpdateStatus, event: UpdateEvent): UpdateStatus => {
  if (event === 'restarted') return 'up_to_date';
  switch (status) {
    case 'up_to_date':
      return event === 'found' ? 'downloading' : status;
    case 'downloading':
      if (event === 'downloaded') return 'pending_restart';
      return event === 'failed' ? 'up_to_date' : status;
    case 'pending_restart':
      return status; // lo descargado espera al reinicio pase lo que pase
  }
};
