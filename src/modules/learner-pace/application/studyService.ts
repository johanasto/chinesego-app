// Casos de uso de la sesión diaria (US1): empezar o retomar, construir el ejercicio y responder.
import type { ClockPort, IdPort } from '../../platform';
import type { ContentRepository, Item } from '../../curriculum';
import { isSlang, pinyinVisibility } from '../../curriculum';
import { createScheduler, type Rating, type ReviewCardRepository } from '../../review';
import { asSessionId, err, ok, type EventBus, type ItemId, type LearnerId, type Result, type SessionId } from '../../../shared';
import { composeSession, type Activity, type Candidate } from '../domain/composeSession';
import { PACES } from '../domain/pace';
import { currentActivity, planSession, shouldResume, start, withProgress, type StudySession } from '../domain/session';
import type { SessionRepository, SettingsRepository } from '../ports/repositories';
import type { StudyEvents } from './events';
import { buildExerciseView, type ExerciseView } from './exerciseView';

/** Ejercicio listo para pantalla: la vista + si se muestra el pinyin + la velocidad del audio. */
export type SessionExercise = ExerciseView & {
  readonly showPinyin: boolean;
  readonly audioRate: number;
  /** Voz elegida (RF-11.2); null = la voz por defecto del paquete. */
  readonly voice: string | null;
  /** RF-07a.1: por defecto las grabaciones se borran al terminar la actividad. */
  readonly keepRecordings: boolean;
};

export type StudyDeps = {
  readonly clock: ClockPort;
  readonly ids: IdPort;
  readonly content: ContentRepository;
  readonly cards: ReviewCardRepository;
  readonly sessions: SessionRepository;
  readonly settings: SettingsRepository;
  readonly events: EventBus<StudyEvents>;
};

export type AnswerError = 'session_not_found' | 'stale_activity' | 'session_completed' | 'item_missing' | 'storage_error';

export type StudyService = {
  /** La sesión de hoy: la retoma si existe; si no, la compone (RF-06, RF-06.2). */
  today(learnerId: LearnerId): Promise<StudySession>;
  exercise(session: StudySession, index: number): Promise<SessionExercise | null>;
  answer(input: {
    learnerId: LearnerId;
    sessionId: SessionId;
    index: number;
    rating: Rating;
    elapsedMs: number;
  }): Promise<Result<StudySession, AnswerError>>;
  /**
   * Tras cambiar el ritmo o un ajuste: si la sesión de hoy aún no se empezó, se rehace
   * con los ajustes nuevos (US3). Una sesión ya empezada no se toca.
   */
  replanIfNotStarted(learnerId: LearnerId): Promise<void>;
  /** Repasos que vencen mañana (pantalla de fin de sesión). */
  dueTomorrow(learnerId: LearnerId): Promise<number>;
};

const PRACTICE_POOL = 60;
const LEVEL = 1; // La v0.1 cubre HSK 1 (RF-03.1).

export const createStudyService = (deps: StudyDeps): StudyService => {
  const { clock, ids, content, cards, sessions, settings, events } = deps;

  const toCandidate = (item: Item): Candidate => ({
    itemId: item.id,
    isChunk: item.kind === 'chunk',
    hasExample: item.examples.some((e) => e.hanzi.includes(item.hanzi)),
    isSlang: isSlang(item),
  });

  const candidatesFor = async (itemIds: readonly ItemId[]): Promise<Candidate[]> => {
    const items = await Promise.all(itemIds.map((id) => content.getItem(id)));
    return items.filter((i): i is Item => i !== null).map(toCandidate);
  };

  /** El avance real sale de las respuestas guardadas: si la app se cerró a medias, se corrige aquí. */
  const reconcile = async (session: StudySession): Promise<StudySession> => {
    const answered = (await cards.listAnswers(session.id)).length;
    if (answered === session.cursor) return session;
    const fixed = withProgress(session, answered, clock.now());
    await sessions.save(fixed);
    return fixed;
  };

  const compose = async (learnerId: LearnerId, reuseId?: SessionId): Promise<StudySession> => {
    const now = clock.now();
    const prefs = await settings.get(learnerId);
    const [due, seen, recent, levelItems] = await Promise.all([
      cards.getDue(learnerId, now),
      cards.listSeenItemIds(learnerId),
      cards.listRecentNotDue(learnerId, now, PRACTICE_POOL),
      content.listItems(LEVEL),
    ]);
    const activities = composeSession({
      pace: PACES[prefs.pace],
      due: await candidatesFor(due.map((c) => c.itemId)),
      newCandidates: levelItems.filter((i) => !seen.has(i.id)).map(toCandidate),
      practicePool: await candidatesFor(recent.map((c) => c.itemId)),
      slangEnabled: prefs.slangEnabled,
    });
    const session = planSession(reuseId ?? asSessionId(ids.newId()), learnerId, activities, clock.today(), now);
    await sessions.save(session);
    return session;
  };

  return {
    today: async (learnerId) => {
      const latest = await sessions.latest(learnerId);
      if (latest && shouldResume(latest, clock.today(), clock.now())) return reconcile(latest);
      return compose(learnerId);
    },

    exercise: async (session, index) => {
      const activity: Activity | undefined = session.activities[index];
      if (!activity) return null;
      const item = await content.getItem(activity.itemId);
      if (!item) return null;
      const [sameLevel, prefs, card] = await Promise.all([
        content.listItems(item.level),
        settings.get(session.learnerId),
        cards.get(session.learnerId, item.id),
      ]);
      const showPinyin = pinyinVisibility(prefs.pinyinMode, card?.successCount ?? 0);
      return { ...buildExerciseView(activity, item, sameLevel, `${session.id}:${index}`), showPinyin, audioRate: prefs.audioRate, voice: prefs.voice, keepRecordings: prefs.keepRecordings };
    },

    answer: async ({ learnerId, sessionId, index, rating, elapsedMs }) => {
      const stored = await sessions.get(sessionId);
      if (!stored || stored.learnerId !== learnerId) return err('session_not_found');
      const session = await reconcile(stored);
      if (session.status === 'completed') return err('session_completed');
      if (index !== session.cursor) return err('stale_activity'); // doble toque o pantalla vieja
      const activity = currentActivity(session);
      if (!activity || !(await content.getItem(activity.itemId))) return err('item_missing');

      const now = clock.now();
      const prefs = await settings.get(learnerId);
      const scheduler = createScheduler(prefs.targetRetention);
      if (!scheduler.ok) return err('storage_error');
      const card = (await cards.get(learnerId, activity.itemId)) ?? scheduler.value.newCard(learnerId, activity.itemId, now);
      const next = scheduler.value.next(card, now, rating);
      const saved = await cards.saveAnswer(next, {
        id: ids.newId(),
        learnerId,
        itemId: activity.itemId,
        exerciseType: activity.exerciseType,
        rating,
        reviewedAt: now,
        elapsedMs: Math.max(0, Math.round(elapsedMs)),
        sessionId,
      });
      if (!saved.ok) return err('storage_error');

      const updated = withProgress(start(session, now), session.cursor + 1, now);
      await sessions.save(updated);
      await events.emit('AnswerRecorded', {
        learnerId,
        sessionId,
        studyDate: session.studyDate,
        itemId: activity.itemId,
        kind: activity.kind,
        exerciseType: activity.exerciseType,
        rating,
        elapsedMs,
        at: now,
      });
      if (updated.status === 'completed') {
        await events.emit('SessionCompleted', {
          learnerId,
          sessionId,
          studyDate: session.studyDate,
          answered: updated.cursor,
          at: now,
        });
      }
      return ok(updated);
    },

    replanIfNotStarted: async (learnerId) => {
      const latest = await sessions.latest(learnerId);
      if (!latest || latest.studyDate !== clock.today() || latest.status !== 'planned') return;
      if ((await cards.listAnswers(latest.id)).length > 0) return;
      await compose(learnerId, latest.id);
    },

    dueTomorrow: async (learnerId) => {
      const endOfTomorrow = clock.now() + 2 * 86_400_000;
      return (await cards.getDue(learnerId, endOfTomorrow as never)).length;
    },
  };
};
