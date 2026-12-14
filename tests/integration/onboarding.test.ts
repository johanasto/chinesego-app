// US4 (T045–T049): bienvenida, prueba de nivel, plan y recordatorio, sobre SQLite real.
import pack from '../../content/packs/dev/pack.json';
import { loadJsonContentRepository } from '../../src/modules/curriculum/adapters/jsonContentRepository';
import { createOnboardingService, createStudyService, skipReminderOnCompletion, type StudyEvents } from '../../src/modules/learner-pace';
import {
  createSqliteLearnerRepository,
  createSqliteSessionRepository,
  createSqliteSettingsRepository,
} from '../../src/modules/learner-pace/adapters/sqliteLearnerPaceRepositories';
import { createFixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createFakeReminders } from '../../src/modules/platform/adapters/reminders/fakeReminders';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { createSqliteReviewCardRepository } from '../../src/modules/review/adapters/sqliteReviewCardRepository';
import { asLearnerId, createEventBus, isOk } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const L = asLearnerId('l1');
const plan = { cue: 'almorzar', place: 'la cocina', time: '14:00' };

const world = async (reminderOptions: { supported?: boolean; permission?: boolean } = {}) => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  await db.run('INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, 0, 1, 0);', [L]);
  const content = loadJsonContentRepository(pack as never);
  if (!isOk(content)) throw new Error('pack');
  const clock = createFixedClock(new Date(2026, 11, 14, 9, 0).getTime());
  const ids = createSequentialIds('id');
  const cards = createSqliteReviewCardRepository(db);
  const sessions = createSqliteSessionRepository(db);
  const settings = createSqliteSettingsRepository(db);
  const events = createEventBus<StudyEvents>();
  const study = createStudyService({ clock, ids, content: content.value, cards, sessions, settings, events });
  const fake = createFakeReminders(clock, reminderOptions);
  skipReminderOnCompletion(events, fake.reminders);
  const onboarding = createOnboardingService({
    clock, ids, content: content.value, cards, learners: createSqliteLearnerRepository(db), sessions, settings,
    reminders: fake.reminders, study,
  });
  return { db, clock, study, onboarding, scheduled: fake.scheduled };
};

const newItems = (s: { activities: readonly { kind: string; itemId: string }[] }) =>
  s.activities.filter((a) => a.kind === 'new').map((a) => a.itemId);

describe('Bienvenida (US4)', () => {
  it('una instalación nueva necesita bienvenida; al terminarla, ya no', async () => {
    const w = await world();
    expect(await w.onboarding.needsWelcome(L)).toBe(true);
    await w.onboarding.finish(L, { startedFromZero: true, plan: null, pace: 'estandar' });
    expect(await w.onboarding.needsWelcome(L)).toBe(false);
  });

  it('escenario 1: "empiezo de cero" → la primera sesión son ítems nuevos de HSK 1, sin prueba', async () => {
    const w = await world();
    expect(await w.onboarding.finish(L, { startedFromZero: true, plan: null, pace: 'estandar' })).toBe('none');
    const session = await w.study.today(L);
    expect(newItems(session)).toHaveLength(10);
    expect(session.activities.some((a) => a.kind === 'review')).toBe(false);
  });

  it('escenario 2: los acertados de la prueba quedan vistos y no aparecen como nuevos', async () => {
    const w = await world();
    const questions = await w.onboarding.placementTest(L);
    expect(questions.length).toBe(11); // el paquete de desarrollo tiene 11 de HSK 1 (con el real, 30)
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(q.options.map((o) => o.id)).toContain(q.correctId);
    }
    expect(await w.onboarding.placementTest(L)).toEqual(questions); // opciones estables

    const known = questions.slice(0, 4).map((q) => q.itemId);
    const answers = questions.map((q) => ({ itemId: q.itemId, correct: known.includes(q.itemId) }));
    expect(await w.onboarding.savePlacement(L, answers)).toEqual({ correct: 4, total: 11 });
    await w.onboarding.finish(L, { startedFromZero: false, plan: null, pace: 'estandar' });

    const fresh = newItems(await w.study.today(L));
    for (const id of known) expect(fresh).not.toContain(id);
    expect(fresh).toHaveLength(7);
  });

  it('prueba con 0 aciertos: no marca nada', async () => {
    const w = await world();
    const questions = await w.onboarding.placementTest(L);
    expect(await w.onboarding.savePlacement(L, questions.map((q) => ({ itemId: q.itemId, correct: false })))).toEqual({ correct: 0, total: 11 });
    expect((await w.db.all('SELECT * FROM review_card;')).length).toBe(0);
  });

  it('escenario 3: plan a las 14:00 → recordatorio local desde hoy, con texto sin culpa', async () => {
    const w = await world();
    expect(await w.onboarding.finish(L, { startedFromZero: true, plan, pace: 'relajado' })).toBe('schedule_from_today');
    expect([...w.scheduled.keys()][0]).toBe('2026-12-14');
    expect(w.scheduled.get('2026-12-14')?.text.body).toBe('Después de almorzar, en la cocina. Unos minutos bastan.');
    expect(await w.onboarding.studyPlan(L)).toEqual(plan);
    expect(newItems(await w.study.today(L))).toHaveLength(5); // eligió Relajado
  });

  it('escenario 4: sin permiso de notificaciones → explicar y seguir funcionando', async () => {
    const w = await world({ permission: false });
    expect(await w.onboarding.finish(L, { startedFromZero: true, plan, pace: 'estandar' })).toBe('explain_permission');
    expect(w.scheduled.size).toBe(0);
    expect((await w.study.today(L)).activities.length).toBeGreaterThan(0);
  });

  it('web: aviso dentro de la app', async () => {
    const w = await world({ supported: false });
    expect(await w.onboarding.finish(L, { startedFromZero: true, plan, pace: 'estandar' })).toBe('in_app');
  });

  it('RF-18.1: al completar la sesión de hoy se quita el aviso de hoy; al reabrir, empieza mañana', async () => {
    const w = await world();
    await w.onboarding.finish(L, { startedFromZero: true, plan, pace: 'estandar' });
    expect(w.scheduled.has('2026-12-14')).toBe(true);
    const session = await w.study.today(L);
    for (let i = 0; i < session.activities.length; i++) {
      await w.study.answer({ learnerId: L, sessionId: session.id, index: i, rating: 'good', elapsedMs: 1 });
    }
    expect(w.scheduled.has('2026-12-14')).toBe(false);
    expect(await w.onboarding.refreshReminder(L)).toBe('schedule_from_tomorrow');
    expect(w.scheduled.has('2026-12-14')).toBe(false);
    expect(w.scheduled.has('2026-12-15')).toBe(true);
  });

  it('quitar el plan cancela los recordatorios', async () => {
    const w = await world();
    await w.onboarding.finish(L, { startedFromZero: true, plan, pace: 'estandar' });
    await w.onboarding.finish(L, { startedFromZero: true, plan: null, pace: 'estandar' });
    expect(w.scheduled.size).toBe(0);
  });
});
