// Integración de la US1 (T032): casos de uso + SQLite real (sql.js) + paquete de desarrollo.
import pack from '../../content/packs/dev/pack.json';
import { loadJsonContentRepository } from '../../src/modules/curriculum/adapters/jsonContentRepository';
import { createStudyService, type StudyEvents, type StudyService } from '../../src/modules/learner-pace';
import {
  createSqliteSessionRepository,
  createSqliteSettingsRepository,
} from '../../src/modules/learner-pace/adapters/sqliteLearnerPaceRepositories';
import { createFixedClock, type FixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import type { SqlDatabase } from '../../src/modules/platform';
import { createSqliteReviewCardRepository } from '../../src/modules/review/adapters/sqliteReviewCardRepository';
import { asLearnerId, createEventBus, isOk } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const L = asLearnerId('learner-1');
const MIN = 60_000;
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();

type World = { db: SqlDatabase; clock: FixedClock; study: StudyService; log: string[] };

const loadPack = () => {
  const content = loadJsonContentRepository(pack as never);
  if (!isOk(content)) throw new Error(String(content.error));
  return content.value;
};

const world = async (): Promise<World> => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  await db.run('INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, 0, 1, 0);', [L]);
  const clock = createFixedClock(at(14, 19));
  const events = createEventBus<StudyEvents>();
  const log: string[] = [];
  events.on('AnswerRecorded', (e) => void log.push(`answer:${e.itemId}`));
  events.on('SessionCompleted', (e) => void log.push(`done:${e.answered}`));
  const study = createStudyService({
    clock,
    ids: createSequentialIds('id'),
    content: loadPack(),
    cards: createSqliteReviewCardRepository(db),
    sessions: createSqliteSessionRepository(db),
    settings: createSqliteSettingsRepository(db),
    events,
  });
  return { db, clock, study, log };
};

const answerRange = async (w: World, from: number, to: number) => {
  let session = await w.study.today(L);
  for (let i = from; i < to; i++) {
    w.clock.advance(MIN / 2);
    const result = await w.study.answer({ learnerId: L, sessionId: session.id, index: i, rating: 'good', elapsedMs: 4000 });
    if (!isOk(result)) throw new Error(result.error);
    session = result.value;
  }
  return session;
};

describe('Sesión diaria sin conexión (US1)', () => {
  it('primer día: compone nuevos + producción, solo de HSK 1, y la guarda', async () => {
    const w = await world();
    const session = await w.study.today(L);
    expect(session.status).toBe('planned');
    expect(session.activities.filter((a) => a.kind === 'new').length).toBe(10);
    expect(session.activities.filter((a) => a.kind === 'production').length).toBe(4);
    const content = loadPack();
    for (const a of session.activities) expect((await content.getItem(a.itemId))?.level).toBe(1);
    expect(await w.study.today(L)).toEqual(session); // la misma al volver a abrir
  });

  it('responder todo completa la sesión, crea tarjetas y emite eventos', async () => {
    const w = await world();
    const total = (await w.study.today(L)).activities.length;
    const done = await answerRange(w, 0, total);
    expect(done.status).toBe('completed');
    expect((await w.db.all('SELECT * FROM review_card;')).length).toBe(10);
    expect((await w.db.all('SELECT * FROM review_log;')).length).toBe(total);
    expect(w.log.at(-1)).toBe(`done:${total}`);
    expect(w.log.filter((e) => e.startsWith('answer')).length).toBe(total);
  });

  it('una sesión completada no acepta más respuestas', async () => {
    const w = await world();
    const total = (await w.study.today(L)).activities.length;
    const done = await answerRange(w, 0, total);
    const again = await w.study.answer({ learnerId: L, sessionId: done.id, index: total, rating: 'good', elapsedMs: 1 });
    expect(again).toEqual({ ok: false, error: 'session_completed' });
  });

  it('guardar y salir: al volver retoma exactamente donde iba (RF-06.2)', async () => {
    const w = await world();
    await answerRange(w, 0, 5);
    w.clock.advance(30 * MIN);
    const resumed = await w.study.today(L);
    expect(resumed.cursor).toBe(5);
    expect(resumed.status).toBe('in_progress');
  });

  it('si la app se cerró entre guardar la respuesta y el avance, el avance se corrige solo', async () => {
    const w = await world();
    const session = await answerRange(w, 0, 3);
    await w.db.run('UPDATE study_session SET cursor = 1 WHERE id = ?;', [session.id]);
    expect((await w.study.today(L)).cursor).toBe(3);
  });

  it('un doble toque no registra dos respuestas', async () => {
    const w = await world();
    const session = await w.study.today(L);
    const input = { learnerId: L, sessionId: session.id, index: 0, rating: 'good' as const, elapsedMs: 1 };
    expect((await w.study.answer(input)).ok).toBe(true);
    expect(await w.study.answer(input)).toEqual({ ok: false, error: 'stale_activity' });
    expect((await w.db.all('SELECT * FROM review_log;')).length).toBe(1);
  });

  it('rechaza la sesión de otro estudiante', async () => {
    const w = await world();
    const session = await w.study.today(L);
    const other = await w.study.answer({ learnerId: asLearnerId('intruso'), sessionId: session.id, index: 0, rating: 'good', elapsedMs: 1 });
    expect(other).toEqual({ ok: false, error: 'session_not_found' });
  });

  it('medianoche: la sesión de las 23:50 se termina a las 00:10 y cuenta para su día', async () => {
    const w = await world();
    w.clock.set(at(13, 23, 50));
    const total = (await w.study.today(L)).activities.length;
    await answerRange(w, 0, 3);
    w.clock.set(at(14, 0, 10));
    const resumed = await w.study.today(L);
    expect(resumed.studyDate).toBe('2026-12-13');
    expect(resumed.cursor).toBe(3);
    const done = await answerRange(w, 3, total);
    expect(done.status).toBe('completed');
    expect(done.studyDate).toBe('2026-12-13');
  });

  it('día siguiente: aparecen repasos de lo aprendido y ningún "nuevo" ya visto', async () => {
    const w = await world();
    const first = await w.study.today(L);
    await answerRange(w, 0, first.activities.length);
    w.clock.set(at(16, 19));
    const next = await w.study.today(L);
    expect(next.id).not.toBe(first.id);
    expect(next.activities.filter((a) => a.kind === 'review').length).toBeGreaterThan(0);
    const seenBefore = new Set(first.activities.map((a) => a.itemId));
    next.activities.filter((a) => a.kind === 'new').forEach((a) => expect(seenBefore.has(a.itemId)).toBe(false));
  });

  it('el ejercicio se construye igual al retomar (opciones con semilla fija)', async () => {
    const w = await world();
    const session = await w.study.today(L);
    const index = session.activities.findIndex((a) => a.exerciseType === 'audio_to_meaning');
    const a = await w.study.exercise(session, index);
    expect(await w.study.exercise(session, index)).toEqual(a);
    if (a?.type !== 'audio_to_meaning') throw new Error('tipo');
    expect(a.options.length).toBe(4);
    expect(new Set(a.options.map((o) => o.label)).size).toBe(4);
    expect(a.options.map((o) => o.id)).toContain(a.correctId);
    expect(await w.study.exercise(session, 999)).toBeNull();
  });

  it('con la jerga desactivada, la sesión no incluye ítems de internet', async () => {
    const w = await world();
    const settings = createSqliteSettingsRepository(w.db);
    await settings.save(L, { ...(await settings.get(L)), slangEnabled: false });
    const session = await w.study.today(L);
    const content = loadPack();
    for (const a of session.activities) expect((await content.getItem(a.itemId))?.register).not.toBe('internet');
  });

  it('dueTomorrow cuenta lo que vence hasta mañana', async () => {
    const w = await world();
    const s = await w.study.today(L);
    await answerRange(w, 0, s.activities.length);
    expect(await w.study.dueTomorrow(L)).toBeGreaterThan(0);
  });
});
