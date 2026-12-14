// Sesión de estudio y sus estados (data-model.md §4):
// planned → in_progress → completed. El avance real es el número de respuestas guardadas.
import type { Instant, LearnerId, LocalDate, SessionId } from '../../../shared';
import type { Activity } from './composeSession';

export type SessionStatus = 'planned' | 'in_progress' | 'completed';

export type StudySession = {
  readonly id: SessionId;
  readonly learnerId: LearnerId;
  /** Día en que EMPEZÓ: una sesión que cruza la medianoche cuenta para ese día. */
  readonly studyDate: LocalDate;
  readonly activities: readonly Activity[];
  readonly cursor: number;
  readonly status: SessionStatus;
  readonly startedAt: Instant | null;
  readonly completedAt: Instant | null;
  readonly updatedAt: Instant;
};

/** Una sesión sin terminar de ayer se retoma si se usó hace menos de esto (caso medianoche). */
export const RESUME_WINDOW_MS = 3 * 60 * 60 * 1000;

export const planSession = (
  id: SessionId,
  learnerId: LearnerId,
  activities: readonly Activity[],
  today: LocalDate,
  now: Instant,
): StudySession => ({
  id,
  learnerId,
  studyDate: today,
  activities,
  cursor: 0,
  status: activities.length === 0 ? 'completed' : 'planned',
  startedAt: null,
  completedAt: activities.length === 0 ? now : null,
  updatedAt: now,
});

/** Aplica el avance según las respuestas guardadas (la fuente de verdad, RNF-11). */
export const withProgress = (session: StudySession, answered: number, now: Instant): StudySession => {
  const cursor = Math.min(Math.max(answered, 0), session.activities.length);
  if (session.status === 'completed') return session;
  if (cursor >= session.activities.length) {
    return { ...session, cursor, status: 'completed', startedAt: session.startedAt ?? now, completedAt: now, updatedAt: now };
  }
  if (cursor === 0 && session.status === 'planned') return session;
  return { ...session, cursor, status: 'in_progress', startedAt: session.startedAt ?? now, updatedAt: now };
};

export const start = (session: StudySession, now: Instant): StudySession =>
  session.status === 'planned' ? { ...session, status: 'in_progress', startedAt: now, updatedAt: now } : session;

/** ¿Hay que retomar esta sesión en vez de crear la de hoy? */
export const shouldResume = (session: StudySession, today: LocalDate, now: Instant): boolean => {
  if (session.studyDate === today) return true;
  return session.status === 'in_progress' && now - session.updatedAt <= RESUME_WINDOW_MS && now >= session.updatedAt;
};

export const currentActivity = (session: StudySession): Activity | null =>
  session.status === 'completed' ? null : (session.activities[session.cursor] ?? null);
