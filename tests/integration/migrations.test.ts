import { MIGRATIONS, migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

const LATEST = Math.max(...MIGRATIONS.map((m) => m.version));

const tableNames = async (db: Awaited<ReturnType<typeof createSqlJsDatabase>>) =>
  (await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;")).map((r) => r.name);

describe('migraciones', () => {
  it('una base vacía llega a la última versión con todas las tablas del modelo', async () => {
    const db = await createSqlJsDatabase();
    const result = await migrate(db);
    expect(result).toEqual({ from: 0, to: LATEST });
    expect(await tableNames(db)).toEqual([
      'item_progress',
      'learner',
      'review_card',
      'review_log',
      'seal_state',
      'settings',
      'study_day',
      'study_session',
    ]);
  });

  it('es idempotente: aplicar dos veces no cambia nada', async () => {
    const db = await createSqlJsDatabase();
    await migrate(db);
    expect(await migrate(db)).toEqual({ from: LATEST, to: LATEST });
  });

  it('una migración que falla se deshace entera y no sube la versión', async () => {
    const db = await createSqlJsDatabase();
    await migrate(db);
    const broken = [...MIGRATIONS, { version: LATEST + 1, name: 'rota', sql: 'CREATE TABLE extra (id TEXT); INSERT INTO no_existe VALUES (1);' }];
    await expect(migrate(db, broken)).rejects.toThrow();
    expect(await tableNames(db)).not.toContain('extra');
    expect((await db.first<{ user_version: number }>('PRAGMA user_version;'))?.user_version).toBe(LATEST);
  });

  it('rechaza una base de datos más nueva que la app', async () => {
    const db = await createSqlJsDatabase();
    await db.exec('PRAGMA user_version = 99;');
    await expect(migrate(db)).rejects.toThrow('más nueva');
  });

  it('las restricciones del esquema rechazan datos imposibles', async () => {
    const db = await createSqlJsDatabase();
    await migrate(db);
    await expect(
      db.run(
        "INSERT INTO review_card (learner_id, item_id, state, due, stability, difficulty, reps, lapses) VALUES ('l', 'i', 'review', 0, 1, 1, -1, 0);",
      ),
    ).rejects.toThrow();
    await expect(
      db.run("INSERT INTO seal_state (learner_id, unit_id, status, progress) VALUES ('l', 'u', 'stamped', 1.5);"),
    ).rejects.toThrow();
  });
});
