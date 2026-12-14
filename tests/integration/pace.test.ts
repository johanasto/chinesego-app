// US3 (quickstart §2.5): cambiar de ritmo cambia la sesión siguiente y la fecha al momento.
import pack from '../../content/packs/dev/pack.json';
import { loadJsonContentRepository } from '../../src/modules/curriculum/adapters/jsonContentRepository';
import { createPaceService, createStudyService, type StudyEvents } from '../../src/modules/learner-pace';
import {
  createSqliteSessionRepository,
  createSqliteSettingsRepository,
} from '../../src/modules/learner-pace/adapters/sqliteLearnerPaceRepositories';
import { createFixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { createSqliteReviewCardRepository } from '../../src/modules/review/adapters/sqliteReviewCardRepository';
import { asLearnerId, createEventBus, isOk } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const L = asLearnerId('l1');

const world = async () => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  await db.run('INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, 0, 1, 0);', [L]);
  const content = loadJsonContentRepository(pack as never);
  if (!isOk(content)) throw new Error('pack');
  const clock = createFixedClock(new Date(2026, 11, 14, 19).getTime());
  const cards = createSqliteReviewCardRepository(db);
  const settings = createSqliteSettingsRepository(db);
  const study = createStudyService({
    clock, ids: createSequentialIds('id'), content: content.value, cards,
    sessions: createSqliteSessionRepository(db), settings, events: createEventBus<StudyEvents>(),
  });
  const pace = createPaceService({ clock, content: content.value, cards, settings, study });
  return { study, pace };
};

const newCount = (s: { activities: readonly { kind: string }[] }) => s.activities.filter((a) => a.kind === 'new').length;

describe('Ritmo (US3)', () => {
  it('Estándar → Relajado: la sesión sin empezar pasa a 5 nuevos y la fecha se recalcula', async () => {
    const { study, pace } = await world();
    const before = await study.today(L);
    expect(newCount(before)).toBe(10);
    const planBefore = await pace.plan(L);
    expect(planBefore.current).toBe('estandar');

    const planAfter = await pace.choose(L, 'relajado');
    expect(planAfter.current).toBe('relajado');
    const after = await study.today(L);
    expect(after.id).toBe(before.id); // la misma sesión del día, rehecha
    expect(newCount(after)).toBe(5);
  });

  it('una sesión ya empezada no se rehace (no se pierde lo hecho)', async () => {
    const { study, pace } = await world();
    const session = await study.today(L);
    await study.answer({ learnerId: L, sessionId: session.id, index: 0, rating: 'good', elapsedMs: 1 });
    await pace.choose(L, 'relajado');
    const again = await study.today(L);
    expect(again.cursor).toBe(1);
    expect(newCount(again)).toBe(10);
  });

  it('el plan trae las 3 opciones con fechas de HSK 1 y HSK 4, y los ítems vistos acortan', async () => {
    const { study, pace } = await world();
    const plan = await pace.plan(L);
    expect(plan.options.map((o) => o.pace.name)).toEqual(['relajado', 'estandar', 'intensivo']);
    const standard = plan.options[1]!;
    expect(standard.hsk1).toMatchObject({ kind: 'date', remaining: 400 });
    expect(standard.hsk4).toMatchObject({ kind: 'date', remaining: 2700 });

    const s = await study.today(L);
    for (let i = 0; i < s.activities.length; i++) {
      await study.answer({ learnerId: L, sessionId: s.id, index: i, rating: 'good', elapsedMs: 1 });
    }
    const later = await pace.plan(L);
    expect(later.options[1]!.hsk1).toMatchObject({ remaining: 390 });
  });

  it('elegir el mismo ritmo no cambia nada', async () => {
    const { study, pace } = await world();
    const before = await study.today(L);
    await pace.choose(L, 'estandar');
    expect(await study.today(L)).toEqual(before);
  });
});
