// API pública del módulo "updates": la app se actualiza sola (US9, RF-17a, RF-17c).
export { nextUpdateStatus, type UpdateEvent, type UpdateStatus } from './domain/updateStatus';
export type { UpdatePort } from './ports/updatePort';
export { UpdateBanner } from './ui/UpdateBanner';
export { UPDATE_STATUS_TEXT, useUpdateStatus } from './ui/useUpdateStatus';
