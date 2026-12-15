// Integración de la US6 (T055-T056): sesiones reales sobre SQLite (sql.js) con el paquete de
// desarrollo. Simula varios días y comprueba constancia, progreso informativo y el sello.
import devPack from '../../content/packs/dev/pack.json';
import { composeServices, type AppServices } from '../../src/app-shell/composition';
import { loadJsonContentRepository, type ContentPackData } from '../../src/modules/curriculum/adapters/jsonContentRepository';
import { DEFAULT_SETTINGS } from '../../src/modules/learner-pace';
import { createFakeBackup } from '../../src/modules/platform/adapters/backup/fakeBackup';
import { createInstall } from '../../src/modules/platform/adapters/persistence';
import { createFakeUpdates } from '../../src/modules/updates/adapters/fakeUpdates';
import { createFakeReminders } from '../../src/modules/platform/adapters/reminders/fakeReminders';
import { createFixedClock, type FixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { createSqliteSettingsRepository } from '../../src/modules/learner-pace/adapters/sqliteLearnerPaceRepositories';
import { createFakeAudioPlayer } from '../../src/modules/speech/adapters/fakeAudioPlayer';
import { createFakeRecorder } from '../../src/modules/speech/adapters/fakeRecorder';
import { createFakeFeedback } from '../../src/modules/design-system/feedback/fakeFeedback';
import { asInstant, isOk, type LearnerId } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

jest.mock('expo-sqlite', () => ({}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'x' }));
jest.mock('expo-audio', () => ({}));
jest.mock('expo-file-system', () => ({}));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: {} }));
jest.mock('expo-notifications', () => ({ setNotificationHandler: jest.fn() }));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-document-picker', () => ({}));
jest.mock('expo-updates', () => ({}));

// El paquete de desarrollo (11 ítems, 1 unidad) hace las cuentas fáciles de seguir.
const devContent = () => {
  const result = loadJsonContentRepository(devPack as ContentPackData);
  if (!isOk(result)) throw new Error('paquete de desarrollo');
  return result.value;
};

// Lunes 14 de diciembre de 2026, 19:00.
const DAY_MS = 86_400_000;
const START = new Date(2026, 11, 14, 19, 0).getTime();

type World = { services: AppServices; clock: FixedClock; learner: LearnerId; db: Awaited<ReturnType<typeof createSqlJsDatabase>> };

const world = async (): Promise<World> => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  const clock = createFixedClock(START);
  const services = composeServices({
    db,
    clock,
    ids: createSequentialIds('id'),
    content: devContent(),
    audio: createFakeAudioPlayer().player,
    recorder: createFakeRecorder().recorder,
    feedback: createFakeFeedback().feedback,
    backupFiles: createFakeBackup().port,
    contentVersion: 'prueba',
    updates: createFakeUpdates().updates,
    install: createInstall(),
    reminders: createFakeReminders(clock).reminders,
  });
  return { services, clock, db, learner: await services.auth.currentLearner() };
};

/** Hace la sesión de hoy entera, respondiendo "bien" con 20 s por actividad. */
const studyToday = async ({ services, clock, learner }: World) => {
  let session = await services.study.today(learner);
  while (session.status !== 'completed') {
    clock.advance(20_000);
    const result = await services.study.answer({ learnerId: learner, sessionId: session.id, index: session.cursor, rating: 'good', elapsedMs: 20_000 });
    if (!isOk(result)) throw new Error(result.error);
    session = result.value;
  }
  return session;
};

const nextDay = (w: World, days = 1) => w.clock.set(START + days * DAY_MS);

describe('Constancia y sellos (US6)', () => {
  it('primer día: cuenta el día, el sello pasa a "en curso" y se ve a medio estampar', async () => {
    const w = await world();
    await studyToday(w);
    const overview = await w.services.progress.overview(w.learner);
    expect(overview.gamification?.consistency.thisWeek).toEqual({ weekStart: '2026-12-14', daysStudied: 1, consistent: false });
    expect(overview.gamification?.consistency.isNewWeek).toBe(false);
    expect(overview.gamification?.seals.map((s) => [s.unit.id, s.seal.status, s.visual])).toEqual([['hsk1-u01', 'in_progress', 0.5]]);
    // Practicar lo recién aprendido el mismo día no cuenta como recordado.
    expect(overview.recognizedByLevel.find((l) => l.level === 1)).toEqual({ level: 1, recognized: 0, total: 11 });
    // 4 actividades de decirlo × 20 s = 80 s ≈ 1 minuto hablado.
    expect(overview.spokenMinutes).toBe(1);
  });

  it('estudiando varios días, los repasos posteriores estampan el sello y se celebra al terminar', async () => {
    const w = await world();
    let stampedDay = -1;
    for (let day = 0; day < 14 && stampedDay < 0; day++) {
      nextDay(w, day);
      const session = await studyToday(w);
      const stamped = await w.services.progress.stampedSince(w.learner, session.startedAt ?? asInstant(0));
      if (stamped.length > 0) {
        stampedDay = day;
        expect(stamped.map((s) => s.unit.sealPlace)).toEqual(['胡同']);
      }
    }
    expect(stampedDay).toBeGreaterThan(0);
    const overview = await w.services.progress.overview(w.learner);
    expect(overview.gamification?.seals[0]?.seal.status).toBe('stamped');
    expect(overview.recognizedByLevel.find((l) => l.level === 1)?.recognized).toBeGreaterThanOrEqual(9);
    expect(overview.streetPhrases).toBeGreaterThanOrEqual(9);
    // Una vez celebrado, ese sello no vuelve a salir como nuevo en la sesión siguiente.
    nextDay(w, stampedDay + 1);
    const after = await studyToday(w);
    expect(await w.services.progress.stampedSince(w.learner, after.startedAt ?? asInstant(0))).toEqual([]);
  });

  it('con N = 4, cuatro días de una semana la hacen constante; la siguiente empieza como "nueva semana"', async () => {
    const w = await world();
    await createSqliteSettingsRepository(w.db).save(w.learner, { ...DEFAULT_SETTINGS, minDaysPerWeek: 4 });
    // El paquete de desarrollo solo tiene 11 ítems de HSK 1: el miércoles 16 no queda nada que
    // estudiar, así que se estudia lunes, martes, jueves y viernes.
    for (const day of [0, 1, 3, 4]) {
      nextDay(w, day);
      await studyToday(w);
    }
    let overview = await w.services.progress.overview(w.learner);
    expect(overview.gamification?.consistency).toMatchObject({ consistentWeeks: 1, thisWeek: { daysStudied: 4, consistent: true } });
    expect(overview.gamification?.minDaysPerWeek).toBe(4);
    nextDay(w, 7); // lunes siguiente, aún sin estudiar
    overview = await w.services.progress.overview(w.learner);
    expect(overview.gamification?.consistency).toEqual({
      consistentWeeks: 1,
      isNewWeek: true,
      thisWeek: { weekStart: '2026-12-21', daysStudied: 0, consistent: false },
    });
    const lastWeek = overview.gamification?.heatmap.at(-2)?.map((c) => c.level > 0);
    expect(lastWeek).toEqual([true, true, false, true, true, false, false]);
  });

  it('"ocultar constancia y sellos": no se calcula ni se celebra nada de eso (RF-19)', async () => {
    const w = await world();
    await createSqliteSettingsRepository(w.db).save(w.learner, { ...DEFAULT_SETTINGS, hideGamification: true });
    const session = await studyToday(w);
    const overview = await w.services.progress.overview(w.learner);
    expect(overview.gamification).toBeNull();
    expect(overview.recognizedByLevel.length).toBeGreaterThan(0); // lo informativo sigue (RF-10)
    expect(await w.services.progress.stampedSince(w.learner, session.startedAt ?? asInstant(0))).toEqual([]);
  });
});
