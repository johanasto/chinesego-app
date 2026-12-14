import { DEFAULT_SETTINGS, parseSettings, type Settings } from '../domain/settings';
import type { StudySession } from '../domain/session';
import type { Learner } from '../domain/learner';
import type { LearnerRepository, SessionRepository, SettingsRepository } from '../ports/repositories';

export const createInMemorySessionRepository = (): SessionRepository => {
  const sessions = new Map<string, StudySession>();
  return {
    get: async (id) => sessions.get(id) ?? null,
    latest: async (learnerId) =>
      [...sessions.values()]
        .filter((s) => s.learnerId === learnerId)
        .sort((a, b) => b.updatedAt - a.updatedAt || b.studyDate.localeCompare(a.studyDate))[0] ?? null,
    save: async (session) => {
      sessions.set(session.id, session);
    },
  };
};

export const createInMemorySettingsRepository = (initial: Partial<Settings> = {}): SettingsRepository => {
  const store = new Map<string, Settings>();
  return {
    get: async (learnerId) => store.get(learnerId) ?? parseSettings({ ...DEFAULT_SETTINGS, ...initial }),
    save: async (learnerId, settings) => {
      store.set(learnerId, parseSettings(settings));
    },
  };
};

export const createInMemoryLearnerRepository = (initial: readonly Learner[] = []): LearnerRepository => {
  const learners = new Map(initial.map((l) => [l.id as string, l]));
  return {
    get: async (id) => learners.get(id) ?? null,
    save: async (learner) => {
      learners.set(learner.id, learner);
    },
  };
};
