// Casos de uso de la bienvenida y del recordatorio (US4: RF-01, RF-18, RF-18.1).
import type { ClockPort, IdPort, ReminderPort } from '../../platform';
import type { ContentRepository } from '../../curriculum';
import { createScheduler, type ReviewCardRepository } from '../../review';
import { asSessionId, type ItemId, type LearnerId } from '../../../shared';
import type { Activity } from '../domain/composeSession';
import {
  decideReminder,
  pickPlacementItems,
  placementOutcome,
  reminderText,
  type PlacementAnswer,
  type ReminderDecision,
  type StudyPlan,
} from '../domain/onboarding';
import type { PaceName } from '../domain/pace';
import type { LearnerRepository, SessionRepository, SettingsRepository } from '../ports/repositories';
import { buildExerciseView, type ChoiceOption } from './exerciseView';
import type { StudyService } from './studyService';

export type PlacementQuestion = {
  readonly itemId: ItemId;
  readonly hanzi: string;
  readonly options: readonly ChoiceOption[];
  readonly correctId: string;
};

export type WelcomeChoices = {
  readonly startedFromZero: boolean;
  readonly plan: StudyPlan | null;
  readonly pace: PaceName;
};

export type OnboardingService = {
  needsWelcome(learnerId: LearnerId): Promise<boolean>;
  /** 30 preguntas de HSK 1: hanzi → significado, con opciones fijas por estudiante. */
  placementTest(learnerId: LearnerId): Promise<readonly PlacementQuestion[]>;
  /** Marca como vistos los acertados (crea su tarjeta como si los hubiera respondido bien). */
  savePlacement(learnerId: LearnerId, answers: readonly PlacementAnswer<ItemId>[]): Promise<{ correct: number; total: number }>;
  finish(learnerId: LearnerId, choices: WelcomeChoices): Promise<ReminderDecision>;
  /** Renueva el recordatorio (al abrir la app): sin aviso hoy si la sesión ya está completa. */
  refreshReminder(learnerId: LearnerId): Promise<ReminderDecision>;
  studyPlan(learnerId: LearnerId): Promise<StudyPlan | null>;
};

export const createOnboardingService = (deps: {
  clock: ClockPort;
  ids: IdPort;
  content: ContentRepository;
  cards: ReviewCardRepository;
  learners: LearnerRepository;
  sessions: SessionRepository;
  settings: SettingsRepository;
  reminders: ReminderPort;
  study: Pick<StudyService, 'replanIfNotStarted'>;
}): OnboardingService => {
  const { clock, ids, content, cards, learners, sessions, settings, reminders } = deps;

  const sessionCompletedToday = async (learnerId: LearnerId) => {
    const latest = await sessions.latest(learnerId);
    return latest?.studyDate === clock.today() && latest.status === 'completed';
  };

  const refreshReminder = async (learnerId: LearnerId): Promise<ReminderDecision> => {
    const learner = await learners.get(learnerId);
    const plan = learner?.plan ?? null;
    const completed = await sessionCompletedToday(learnerId);
    const decision = decideReminder({
      hasPlan: plan !== null,
      supported: reminders.isSupported(),
      permission: 'undetermined',
      sessionCompletedToday: completed,
    });
    if (decision === 'none') {
      await reminders.cancel();
      return decision;
    }
    if (decision === 'in_app' || plan === null) return decision;
    // La hora elegida en Ajustes manda; si no hay, la del plan de la bienvenida (data-model §2).
    const time = (await settings.get(learnerId)).reminderTime ?? plan.time;
    const result = await reminders.schedule(time, reminderText(plan), { fromTomorrow: completed });
    if (!result.ok) return result.error === 'unsupported' ? 'in_app' : 'explain_permission';
    return decision;
  };

  return {
    needsWelcome: async (learnerId) => ((await learners.get(learnerId))?.onboardedAt ?? null) === null,

    placementTest: async (learnerId) => {
      const level1 = await content.listItems(1);
      return pickPlacementItems(level1).map((item, index) => {
        const activity: Activity = { kind: 'new', itemId: item.id, exerciseType: 'audio_to_meaning' };
        const view = buildExerciseView(activity, item, level1, `placement:${learnerId}:${index}`);
        if (view.type !== 'audio_to_meaning') throw new Error('vista inesperada');
        return { itemId: item.id, hanzi: item.hanzi, options: view.options, correctId: view.correctId };
      });
    },

    savePlacement: async (learnerId, answers) => {
      const outcome = placementOutcome(answers);
      const prefs = await settings.get(learnerId);
      const scheduler = createScheduler(prefs.targetRetention);
      if (!scheduler.ok) throw new Error(scheduler.error);
      const now = clock.now();
      for (const itemId of outcome.known) {
        if (await cards.get(learnerId, itemId)) continue;
        const card = scheduler.value.next(scheduler.value.newCard(learnerId, itemId, now), now, 'good');
        const saved = await cards.saveAnswer(card, {
          id: ids.newId(),
          learnerId,
          itemId,
          exerciseType: 'hanzi_to_reading',
          rating: 'good',
          reviewedAt: now,
          elapsedMs: 0,
          sessionId: asSessionId(`prueba-de-nivel:${learnerId}`),
        });
        if (!saved.ok) throw new Error(saved.error);
      }
      await deps.study.replanIfNotStarted(learnerId);
      return { correct: outcome.correct, total: outcome.total };
    },

    finish: async (learnerId, choices) => {
      const learner = await learners.get(learnerId);
      if (!learner) throw new Error('Estudiante no encontrado');
      const now = clock.now();
      await learners.save({
        ...learner,
        startedFromZero: choices.startedFromZero,
        plan: choices.plan,
        onboardedAt: now,
        lastKnownNow: Math.max(learner.lastKnownNow, now) as typeof now,
      });
      const prefs = await settings.get(learnerId);
      if (prefs.pace !== choices.pace) {
        await settings.save(learnerId, { ...prefs, pace: choices.pace });
        await deps.study.replanIfNotStarted(learnerId);
      }
      return refreshReminder(learnerId);
    },

    refreshReminder,
    studyPlan: async (learnerId) => (await learners.get(learnerId))?.plan ?? null,
  };
};
