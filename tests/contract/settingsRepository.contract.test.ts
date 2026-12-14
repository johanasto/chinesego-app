// Contrato de SettingsRepository (T043): en memoria y SQLite se comportan igual.
import { DEFAULT_SETTINGS, type SettingsRepository } from '../../src/modules/learner-pace';
import { createInMemorySettingsRepository } from '../../src/modules/learner-pace/adapters/inMemoryLearnerPaceRepositories';
import { createSqliteSettingsRepository } from '../../src/modules/learner-pace/adapters/sqliteLearnerPaceRepositories';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { asLearnerId } from '../../src/shared';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const L = asLearnerId('l1');

const sqliteWithLearners = async () => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  for (const id of ['l1', 'otro']) {
    await db.run('INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, 0, 1, 0);', [id]);
  }
  return db;
};

const contract = (name: string, make: () => Promise<SettingsRepository>) =>
  describe(`SettingsRepository · ${name}`, () => {
    it('sin nada guardado devuelve los valores por defecto', async () => {
      expect(await (await make()).get(L)).toEqual(DEFAULT_SETTINGS);
    });

    it('guarda y recupera; guardar otra vez sustituye', async () => {
      const repo = await make();
      await repo.save(L, { ...DEFAULT_SETTINGS, pace: 'relajado', minDaysPerWeek: 3 });
      await repo.save(L, { ...DEFAULT_SETTINGS, pace: 'intensivo', minDaysPerWeek: 3 });
      expect(await repo.get(L)).toMatchObject({ pace: 'intensivo', minDaysPerWeek: 3 });
      expect(await repo.get(asLearnerId('otro'))).toEqual(DEFAULT_SETTINGS);
    });

    it('un valor fuera de rango no se guarda: vuelve al de por defecto', async () => {
      const repo = await make();
      await repo.save(L, { ...DEFAULT_SETTINGS, targetRetention: 0.99, minDaysPerWeek: 9 });
      expect(await repo.get(L)).toMatchObject({ targetRetention: 0.9, minDaysPerWeek: 5 });
    });
  });

contract('en memoria', async () => createInMemorySettingsRepository());
contract('SQLite', async () => createSqliteSettingsRepository(await sqliteWithLearners()));

describe('SettingsRepository · SQLite con datos dañados', () => {
  it('un JSON roto devuelve los valores por defecto sin romper la app', async () => {
    const db = await sqliteWithLearners();
    await db.run("INSERT INTO settings (learner_id, json) VALUES (?, '{roto');", [L]);
    expect(await createSqliteSettingsRepository(db).get(L)).toEqual(DEFAULT_SETTINGS);
  });
});
