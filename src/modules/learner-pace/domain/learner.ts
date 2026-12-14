// Estudiante (data-model.md §2). Un solo estudiante local en la v0.1.
import type { Instant, LearnerId } from '../../../shared';
import type { StudyPlan } from './onboarding';

export type Learner = {
  readonly id: LearnerId;
  readonly createdAt: Instant;
  readonly startedFromZero: boolean;
  readonly plan: StudyPlan | null;
  readonly lastBackupAt: Instant | null;
  readonly lastKnownNow: Instant;
  /** null hasta terminar la bienvenida (migración 3). */
  readonly onboardedAt: Instant | null;
};
