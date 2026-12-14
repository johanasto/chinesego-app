// Transiciones del estado de actualización (data-model.md §7, RF-17a).
import { nextUpdateStatus, type UpdateEvent, type UpdateStatus } from './updateStatus';

describe('nextUpdateStatus', () => {
  it.each<[UpdateStatus, UpdateEvent, UpdateStatus]>([
    ['up_to_date', 'found', 'downloading'],
    ['up_to_date', 'none', 'up_to_date'],
    ['downloading', 'downloaded', 'pending_restart'],
    ['downloading', 'failed', 'up_to_date'],
    ['pending_restart', 'restarted', 'up_to_date'],
    // Lo ya descargado no se pierde por otra comprobación ni por un fallo posterior.
    ['pending_restart', 'found', 'pending_restart'],
    ['pending_restart', 'none', 'pending_restart'],
    ['pending_restart', 'failed', 'pending_restart'],
    // Eventos fuera de orden: no cambian nada.
    ['up_to_date', 'downloaded', 'up_to_date'],
    ['up_to_date', 'failed', 'up_to_date'],
    ['downloading', 'found', 'downloading'],
    ['downloading', 'none', 'downloading'],
    ['up_to_date', 'restarted', 'up_to_date'],
    ['downloading', 'restarted', 'up_to_date'],
  ])('%s + %s → %s', (from, event, to) => {
    expect(nextUpdateStatus(from, event)).toBe(to);
  });
});
