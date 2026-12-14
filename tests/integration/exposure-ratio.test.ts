// T077 (RF-03.1): proporción estándar/coloquial de 75/25 en la EXPOSICIÓN, medida como el % de
// actividades con ítems coloquiales (coloquial + internet) a lo largo de 7 días simulados (± 10 puntos).
// Usa el paquete real de HSK 1 (content/packs/hsk1) con SQLite real (sql.js).
import items from '../../content/packs/hsk1/items.json';
import units from '../../content/packs/hsk1/units.json';
import { isColloquial } from '../../src/modules/curriculum';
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

const L = asLearnerId('learner-1');
const DAYS = 7;
const TARGET = 25;
const TOLERANCE = 10;
const at = (d: number, h: number) => new Date(2026, 11, d, h).getTime();

const loadHsk1 = () => {
  const content = loadJsonContentRepository({ version: 'hsk1-borrador', items, units } as never);
  if (!isOk(content)) throw new Error(String(content.error));
  return content.value;
};

/** Simula 7 días respondiendo todo con "bien" y devuelve el % de actividades coloquiales. */
const colloquialShare = async (pace: 'relajado' | 'estandar' | 'intensivo') => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  await db.run('INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, 0, 1, 0);', [L]);
  const clock = createFixedClock(at(14, 19));
  const content = loadHsk1();
  const cards = createSqliteReviewCardRepository(db);
  const settings = createSqliteSettingsRepository(db);
  const study = createStudyService({
    clock,
    ids: createSequentialIds('id'),
    content,
    cards,
    sessions: createSqliteSessionRepository(db),
    settings,
    events: createEventBus<StudyEvents>(),
  });
  await createPaceService({ clock, content, cards, settings, study }).choose(L, pace);

  let total = 0;
  let colloquial = 0;
  for (let day = 0; day < DAYS; day++) {
    clock.set(at(14 + day, 19));
    let session = await study.today(L);
    for (const [index, activity] of session.activities.entries()) {
      const item = await content.getItem(activity.itemId);
      total += 1;
      if (item && isColloquial(item)) colloquial += 1;
      clock.advance(30_000);
      const result = await study.answer({ learnerId: L, sessionId: session.id, index, rating: 'good', elapsedMs: 4000 });
      if (!isOk(result)) throw new Error(result.error);
      session = result.value;
    }
  }
  return { total, share: (100 * colloquial) / total };
};

describe('Proporción estándar/coloquial en 7 días (RF-03.1, T077)', () => {
  it.each(['relajado', 'estandar', 'intensivo'] as const)('ritmo %s: 25 % ± 10 de actividades coloquiales', async (pace) => {
    const { total, share } = await colloquialShare(pace);
    expect(total).toBeGreaterThan(0);
    expect(share).toBeGreaterThanOrEqual(TARGET - TOLERANCE);
    expect(share).toBeLessThanOrEqual(TARGET + TOLERANCE);
  });
});
