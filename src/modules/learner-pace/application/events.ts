import type { Instant, ItemId, LearnerId, LocalDate, SessionId } from '../../../shared';
import type { ActivityKind, ExerciseType } from '../domain/composeSession';

/** Eventos de dominio que publica learner-pace (los escucha progress en la US6). */
export type StudyEvents = {
  AnswerRecorded: {
    readonly learnerId: LearnerId;
    readonly sessionId: SessionId;
    readonly studyDate: LocalDate;
    readonly itemId: ItemId;
    readonly kind: ActivityKind;
    readonly exerciseType: ExerciseType;
    readonly rating: 'again' | 'hard' | 'good' | 'easy';
    readonly elapsedMs: number;
    readonly at: Instant;
  };
  SessionCompleted: {
    readonly learnerId: LearnerId;
    readonly sessionId: SessionId;
    readonly studyDate: LocalDate;
    readonly answered: number;
    readonly at: Instant;
  };
};
