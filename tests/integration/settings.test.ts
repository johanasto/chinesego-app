// US7 (T061, RF-11): cambiar ajustes y sus efectos, sobre SQLite real.
import pack from '../../content/packs/dev/pack.json';
import { loadJsonContentRepository } from '../../src/modules/curriculum/adapters/jsonContentRepository';
import {
  createOnboardingService,
  createSettingsService,
  createStudyService,
  DEFAULT_SETTINGS,
  type StudyEvents,
} from '../../src/modules/learner-pace';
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
import { asItemId, asLearnerId, createEventBus, isOk } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const L = asLearnerId('l1');
const SLANG = 'c001';

// Copia del paquete de desarrollo con un ítem marcado como jerga de internet.
const slangPack = { ...pack, items: pack.items.map((item) => (item.id === SLANG ? { ...item, registro: 'internet' } : item)) };

const world = async () => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  await db.run('INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, 0, 1, 0);', [L]);
  const content = loadJsonContentRepository(slangPack as never);
  if (!isOk(content)) throw new Error('pack');
  const clock = createFixedClock(new Date(2026, 11, 14, 9, 0).getTime());
  const ids = createSequentialIds('id');
  const cards = createSqliteReviewCardRepository(db);
  const sessions = createSqliteSessionRepository(db);
  const settings = createSqliteSettingsRepository(db);
  const study = createStudyService({ clock, ids, content: content.value, cards, sessions, settings, events: createEventBus<StudyEvents>() });
  const fake = createFakeReminders(clock);
  const onboarding = createOnboardingService({
    clock, ids, content: content.value, cards, learners: createSqliteLearnerRepository(db), sessions, settings,
    reminders: fake.reminders, study,
  });
  const service = createSettingsService({ settings, content: content.value, cards, study, refreshReminder: onboarding.refreshReminder });
  return { db, study, onboarding, service, cards, scheduled: fake.scheduled };
};

const answerAll = async (w: Awaited<ReturnType<typeof world>>) => {
  const session = await w.study.today(L);
  for (let i = 0; i < session.activities.length; i++) {
    await w.study.answer({ learnerId: L, sessionId: session.id, index: i, rating: 'good', elapsedMs: 1 });
  }
};
const items = (s: { activities: readonly { itemId: string }[] }) => s.activities.map((a) => a.itemId);

describe('Ajustes (US7)', () => {
  it('sin cambios guardados, devuelve los valores por defecto', async () => {
    const w = await world();
    expect(await w.service.get(L)).toEqual(DEFAULT_SETTINGS);
  });

  it('guarda un parche válido y lo recuerda', async () => {
    const w = await world();
    const result = await w.service.update(L, { theme: 'oscuro', pinyinMode: 'nunca', audioRate: 0.75, uiSounds: false });
    expect(isOk(result)).toBe(true);
    expect(await w.service.get(L)).toMatchObject({ theme: 'oscuro', pinyinMode: 'nunca', audioRate: 0.75, uiSounds: false });
  });

  it('guarda la voz elegida y vuelve a la de por defecto con null (RF-11.2)', async () => {
    const w = await world();
    expect((await w.service.get(L)).voice).toBeNull();
    expect(isOk(await w.service.update(L, { voice: 'kokoro-yunjian' }))).toBe(true);
    expect((await w.service.get(L)).voice).toBe('kokoro-yunjian');
    expect(await w.service.update(L, { voice: 'Voz Rara' })).toEqual({ ok: false, error: { kind: 'invalid', fields: ['voice'] } });
    expect(isOk(await w.service.update(L, { voice: null }))).toBe(true);
    expect((await w.service.get(L)).voice).toBeNull();
  });

  it('un valor fuera de rango no guarda nada y dice qué campo falla', async () => {
    const w = await world();
    const result = await w.service.update(L, { theme: 'oscuro', targetRetention: 0.99, minDaysPerWeek: 0 });
    expect(result).toEqual({ ok: false, error: { kind: 'invalid', fields: ['targetRetention', 'minDaysPerWeek'] } });
    expect((await w.service.get(L)).theme).toBe('auto');
  });

  it('desactivar la jerga suspende sus tarjetas sin borrarlas; activarla las recupera (RF-11)', async () => {
    const w = await world();
    expect(items(await w.study.today(L))).toContain(SLANG);
    await answerAll(w);
    expect(await w.cards.get(L, asItemId(SLANG))).not.toBeNull();

    await w.service.update(L, { slangEnabled: false });
    const suspended = await w.cards.get(L, asItemId(SLANG));
    expect(suspended?.suspended).toBe(true);
    expect(suspended?.reps).toBeGreaterThan(0); // la historia sigue ahí
    expect((await w.cards.get(L, asItemId('c002')))?.suspended).toBe(false);

    await w.service.update(L, { slangEnabled: true });
    expect((await w.cards.get(L, asItemId(SLANG)))?.suspended).toBe(false);
  });

  it('desactivar la jerga rehace la sesión de hoy si aún no empezó', async () => {
    const w = await world();
    const before = await w.study.today(L);
    expect(items(before)).toContain(SLANG);
    await w.service.update(L, { slangEnabled: false });
    const after = await w.study.today(L);
    expect(after.id).toBe(before.id);
    expect(items(after)).not.toContain(SLANG);
  });

  it('la hora del recordatorio de Ajustes sustituye a la del plan', async () => {
    const w = await world();
    await w.onboarding.finish(L, { startedFromZero: true, plan: { cue: 'almorzar', place: 'casa', time: '14:00' }, pace: 'estandar' });
    expect(w.scheduled.get('2026-12-14')?.time).toBe('14:00');
    await w.service.update(L, { reminderTime: '20:30' });
    expect(w.scheduled.get('2026-12-14')?.time).toBe('20:30');
    await w.service.update(L, { reminderTime: null });
    expect(w.scheduled.get('2026-12-14')?.time).toBe('14:00');
  });
});
