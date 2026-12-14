// Tarjeta de repaso y su registro (data-model.md §3). Una tarjeta por ítem (RF-05).
import type { Instant, ItemId, LearnerId, SessionId } from '../../../shared';

export type CardState = 'new' | 'learning' | 'review' | 'relearning';
export type Rating = 'again' | 'hard' | 'good' | 'easy';
export type ExerciseType = 'audio_to_meaning' | 'meaning_to_speech' | 'hanzi_to_reading' | 'complete_chunk';

export const RATINGS: readonly Rating[] = ['again', 'hard', 'good', 'easy'];
export const EXERCISE_TYPES: readonly ExerciseType[] = [
  'audio_to_meaning',
  'meaning_to_speech',
  'hanzi_to_reading',
  'complete_chunk',
];

export type ReviewCard = {
  readonly learnerId: LearnerId;
  readonly itemId: ItemId;
  readonly state: CardState;
  readonly due: Instant;
  readonly stability: number;
  readonly difficulty: number;
  readonly scheduledDays: number;
  readonly learningSteps: number;
  readonly reps: number;
  readonly lapses: number;
  readonly lastReview: Instant | null;
  readonly suspended: boolean;
  /** Aciertos acumulados (bien o fácil): el pinyin "desvanecido" se oculta con ≥ 3. */
  readonly successCount: number;
};

export type ReviewLog = {
  readonly id: string;
  readonly learnerId: LearnerId;
  readonly itemId: ItemId;
  readonly exerciseType: ExerciseType;
  readonly rating: Rating;
  readonly reviewedAt: Instant;
  readonly elapsedMs: number;
  readonly sessionId: SessionId;
};
