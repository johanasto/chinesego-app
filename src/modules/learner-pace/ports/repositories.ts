import type { LearnerId, SessionId } from '../../../shared';
import type { Learner } from '../domain/learner';
import type { StudySession } from '../domain/session';
import type { Settings } from '../domain/settings';

/** Dueño de las sesiones (módulo learner-pace). */
export interface SessionRepository {
  get(id: SessionId): Promise<StudySession | null>;
  /** La sesión usada más recientemente. */
  latest(learnerId: LearnerId): Promise<StudySession | null>;
  save(session: StudySession): Promise<void>;
}

export interface SettingsRepository {
  /** Siempre devuelve ajustes válidos: lo que falte o esté dañado vuelve al valor por defecto. */
  get(learnerId: LearnerId): Promise<Settings>;
  save(learnerId: LearnerId, settings: Settings): Promise<void>;
}

export interface LearnerRepository {
  get(id: LearnerId): Promise<Learner | null>;
  save(learner: Learner): Promise<void>;
}
