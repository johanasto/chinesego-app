// Contrato de ProgressRepository (T055): en memoria y SQLite se comportan igual.
import { createInMemoryProgressRepository } from '../../src/modules/progress/adapters/inMemoryProgressRepository';
import { createSqliteProgressRepository } from '../../src/modules/progress/adapters/sqliteProgressRepository';
import type { ProgressChange, ProgressRepository } from '../../src/modules/progress';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { asInstant, asItemId, asLearnerId, asUnitId, type LocalDate } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const L = asLearnerId('l1');
const OTHER = asLearnerId('otro');
const d = (s: string) => s as LocalDate;

const change = (date: string, itemId = 'c001', over: Partial<ProgressChange> = {}): ProgressChange => ({
  date: d(date),
  delta: { reviews: 1, minutes: 0.5, spokenSeconds: 10 },
  item: { itemId: asItemId(itemId), learnedOn: d('2026-12-14'), recalled: false },
  seals: [],
  ...over,
});

const contract = (name: string, make: () => Promise<ProgressRepository>) =>
  describe(`ProgressRepository · ${name}`, () => {
    it('sin actividad: nada guardado', async () => {
      const repo = await make();
      expect(await repo.latestDay(L)).toBeNull();
      expect(await repo.listDays(L, d('2026-01-01'), d('2026-12-31'))).toEqual([]);
      expect((await repo.itemProgress(L)).size).toBe(0);
      expect(await repo.getSeals(L)).toEqual([]);
    });

    it('suma la actividad del mismo día y separa días y estudiantes', async () => {
      const repo = await make();
      await repo.record(L, change('2026-12-14'));
      await repo.record(L, change('2026-12-14', 'c002'));
      await repo.record(L, change('2026-12-15'));
      await repo.record(OTHER, change('2026-12-20'));
      expect(await repo.listDays(L, d('2026-12-14'), d('2026-12-15'))).toEqual([
        { date: '2026-12-14', reviews: 2, minutes: 1, spokenSeconds: 20 },
        { date: '2026-12-15', reviews: 1, minutes: 0.5, spokenSeconds: 10 },
      ]);
      expect(await repo.listDays(L, d('2026-12-15'), d('2026-12-15'))).toHaveLength(1);
      expect(await repo.latestDay(L)).toBe('2026-12-15');
    });

    it('guarda el último estado de cada ítem', async () => {
      const repo = await make();
      await repo.record(L, change('2026-12-14'));
      await repo.record(L, change('2026-12-15', 'c001', { item: { itemId: asItemId('c001'), learnedOn: d('2026-12-14'), recalled: true } }));
      expect([...(await repo.itemProgress(L)).values()]).toEqual([{ itemId: 'c001', learnedOn: '2026-12-14', recalled: true }]);
      expect((await repo.itemProgress(OTHER)).size).toBe(0);
    });

    it('guarda y sustituye sellos', async () => {
      const repo = await make();
      const u = asUnitId('hsk1-u01');
      await repo.record(L, change('2026-12-14', 'c001', { seals: [{ unitId: u, status: 'in_progress', progress: 0.1, stampedAt: null }] }));
      await repo.record(L, change('2026-12-15', 'c001', { seals: [{ unitId: u, status: 'stamped', progress: 0.8, stampedAt: asInstant(500) }] }));
      expect(await repo.getSeals(L)).toEqual([{ unitId: 'hsk1-u01', status: 'stamped', progress: 0.8, stampedAt: 500 }]);
    });
  });

const sqlite = async () => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  return createSqliteProgressRepository(db);
};

contract('en memoria', async () => createInMemoryProgressRepository());
contract('SQLite', sqlite);

describe('SQLite · todo o nada (RNF-11)', () => {
  it('si un sello no se puede guardar, tampoco se suma el día ni el ítem', async () => {
    const db = await createSqlJsDatabase();
    await migrate(db);
    const repo = createSqliteProgressRepository(db);
    const broken = { unitId: asUnitId('u'), status: 'stamped' as const, progress: 2, stampedAt: null }; // progress > 1: lo rechaza la base
    await expect(repo.record(L, change('2026-12-14', 'c001', { seals: [broken] }))).rejects.toThrow();
    expect(await repo.latestDay(L)).toBeNull();
    expect((await repo.itemProgress(L)).size).toBe(0);
  });
});
