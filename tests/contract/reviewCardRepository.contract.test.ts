// Prueba de contrato de ReviewCardRepository (T028): el doble en memoria y SQLite real
// se comportan igual, incluida la atomicidad de saveAnswer (RNF-11).
import { createInMemoryReviewCardRepository } from '../../src/modules/review/adapters/inMemoryReviewCardRepository';
import { createSqliteReviewCardRepository } from '../../src/modules/review/adapters/sqliteReviewCardRepository';
import type { ReviewCard, ReviewLog } from '../../src/modules/review/domain/reviewCard';
import type { ReviewCardRepository } from '../../src/modules/review/ports/reviewCardRepository';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { asInstant, asItemId, asLearnerId, asSessionId } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const L = asLearnerId('learner-1');
const OTHER = asLearnerId('learner-2');
const T = (minutes: number) => asInstant(Date.UTC(2026, 11, 14, 10, 0) + minutes * 60_000);

const card = (item: string, dueMin: number, extra: Partial<ReviewCard> = {}): ReviewCard => ({
  learnerId: L,
  itemId: asItemId(item),
  state: 'review',
  due: T(dueMin),
  stability: 3,
  difficulty: 5,
  scheduledDays: 3,
  learningSteps: 0,
  reps: 2,
  lapses: 0,
  lastReview: T(dueMin - 60),
  suspended: false,
  successCount: 2,
  ...extra,
});

let logCounter = 0;
const log = (c: ReviewCard, session = 's1', extra: Partial<ReviewLog> = {}): ReviewLog => ({
  id: `log-${++logCounter}`,
  learnerId: c.learnerId,
  itemId: c.itemId,
  exerciseType: 'audio_to_meaning',
  rating: 'good',
  reviewedAt: T(logCounter),
  elapsedMs: 4000,
  sessionId: asSessionId(session),
  ...extra,
});

type Factory = () => Promise<ReviewCardRepository>;

const contract = (name: string, make: Factory) =>
  describe(`ReviewCardRepository · ${name}`, () => {
    let repo: ReviewCardRepository;
    beforeEach(async () => {
      repo = await make();
    });

    const save = async (c: ReviewCard, l: ReviewLog = log(c)) => expect((await repo.saveAnswer(c, l)).ok).toBe(true);

    it('guarda y recupera una tarjeta', async () => {
      const c = card('w0001', 0);
      await save(c);
      expect(await repo.get(L, c.itemId)).toEqual(c);
      expect(await repo.get(L, asItemId('w9999'))).toBeNull();
    });

    it('saveAnswer actualiza la tarjeta existente (una tarjeta por ítem)', async () => {
      await save(card('w0001', 0));
      await save(card('w0001', 100, { reps: 3 }));
      expect((await repo.get(L, asItemId('w0001')))?.reps).toBe(3);
      expect((await repo.listSeenItemIds(L)).size).toBe(1);
    });

    it('getDue: solo vencidas, sin suspendidas, ordenadas por fecha y por estudiante', async () => {
      await save(card('w0003', 30));
      await save(card('w0001', 10));
      await save(card('w0002', 20, { suspended: true }));
      await save(card('w0004', 61));
      await save({ ...card('w0005', 0), learnerId: OTHER });
      const due = await repo.getDue(L, T(60));
      expect(due.map((c) => c.itemId)).toEqual(['w0001', 'w0003']);
    });

    it('getDue incluye la tarjeta que vence exactamente en el límite', async () => {
      await save(card('w0001', 60));
      expect((await repo.getDue(L, T(60))).length).toBe(1);
      expect((await repo.getDue(L, T(59))).length).toBe(0);
    });

    it('listSeenItemIds incluye las suspendidas', async () => {
      await save(card('w0001', 0, { suspended: true }));
      expect([...(await repo.listSeenItemIds(L))]).toEqual(['w0001']);
    });

    it('listRecentNotDue: no vencidas, la última repasada primero, con límite', async () => {
      await save(card('w0001', 500, { lastReview: T(1) }));
      await save(card('w0002', 500, { lastReview: T(3) }));
      await save(card('w0003', 500, { lastReview: T(2) }));
      await save(card('w0004', 5));
      const recent = await repo.listRecentNotDue(L, T(10), 2);
      expect(recent.map((c) => c.itemId)).toEqual(['w0002', 'w0003']);
    });

    it('setSuspended suspende y reactiva sin borrar (RF-11)', async () => {
      await save(card('w0001', 0));
      await repo.setSuspended(L, [asItemId('w0001'), asItemId('w0404')], true);
      expect((await repo.getDue(L, T(60))).length).toBe(0);
      expect((await repo.get(L, asItemId('w0001')))?.suspended).toBe(true);
      await repo.setSuspended(L, [asItemId('w0001')], false);
      expect((await repo.getDue(L, T(60))).length).toBe(1);
    });

    it('listAnswers devuelve las respuestas de la sesión en orden', async () => {
      const a = card('w0001', 0);
      const b = card('w0002', 0);
      await save(a, log(a, 's1'));
      await save(b, log(b, 's2'));
      await save(b, log(b, 's1'));
      expect((await repo.listAnswers(asSessionId('s1'))).map((l) => l.itemId)).toEqual(['w0001', 'w0002']);
    });

    it('atomicidad: si la respuesta no se puede guardar, la tarjeta tampoco cambia (RNF-11)', async () => {
      const original = card('w0001', 0, { reps: 2 });
      const firstLog = log(original);
      await save(original, firstLog);
      const result = await repo.saveAnswer({ ...original, reps: 3 }, { ...firstLog }); // id repetido
      expect(result).toEqual({ ok: false, error: 'duplicate_log' });
      expect((await repo.get(L, original.itemId))?.reps).toBe(2);
      expect((await repo.listAnswers(asSessionId('s1'))).length).toBe(1);
    });
  });

contract('en memoria', async () => createInMemoryReviewCardRepository());
contract('SQLite', async () => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  return createSqliteReviewCardRepository(db);
});
