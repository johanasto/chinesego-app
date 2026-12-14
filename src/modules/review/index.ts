// API pública del módulo "review": repaso espaciado.
export {
  EXERCISE_TYPES,
  RATINGS,
  type CardState,
  type ExerciseType,
  type Rating,
  type ReviewCard,
  type ReviewLog,
} from './domain/reviewCard';
export { createScheduler, DEFAULT_RETENTION, MAX_RETENTION, MIN_RETENTION, type Scheduler } from './domain/scheduler';
export type { ReviewCardRepository, StorageError } from './ports/reviewCardRepository';
