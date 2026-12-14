// API pública del módulo "progress": constancia semanal, progreso informativo y sellos (US6).
// Otros módulos y las pantallas solo importan desde aquí (docs/guia-arquitectura-y-codigo.md).
export type { ProgressChange, ProgressRepository } from './ports/progressRepository';
export { visualProgress, type ItemProgress, type Seal, type SealStatus } from './domain/seals';
export { type Consistency, type DayActivity, type HeatCell, type HeatLevel, type WeekSummary } from './domain/weeks';
export { recordAnswer, trackProgress, type TrackProgressDeps } from './application/onAnswerRecorded';
export {
  createProgressService,
  type ProgressOverview,
  type ProgressService,
  type ProgressServiceDeps,
  type SealView,
} from './application/progressService';
