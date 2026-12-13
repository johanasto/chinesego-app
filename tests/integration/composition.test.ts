import { composeServices } from '../../src/app-shell/composition';
import { createFixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

jest.mock('expo-sqlite', () => ({}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'x' }));

describe('raíz de composición', () => {
  it('crea el estudiante local una sola vez y siempre devuelve el mismo', async () => {
    const db = await createSqlJsDatabase();
    await migrate(db);
    const services = composeServices({ db, clock: createFixedClock(1_000), ids: createSequentialIds('learner') });

    const first = await services.auth.currentLearner();
    const second = await services.auth.currentLearner();

    expect(first).toBe('learner-1');
    expect(second).toBe(first);
    expect((await db.all('SELECT id FROM learner;')).length).toBe(1);
  });

  it('dos peticiones simultáneas en la primera apertura crean un solo estudiante', async () => {
    const db = await createSqlJsDatabase();
    await migrate(db);
    const services = composeServices({ db, clock: createFixedClock(1_000), ids: createSequentialIds('learner') });

    const [a, b] = await Promise.all([services.auth.currentLearner(), services.auth.currentLearner()]);

    expect(a).toBe(b);
    expect((await db.all('SELECT id FROM learner;')).length).toBe(1);
  });
});
