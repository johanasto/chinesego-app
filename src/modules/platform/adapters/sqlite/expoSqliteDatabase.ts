// Adaptador real: expo-sqlite en Android y web (ADR 0002).
import * as SQLite from 'expo-sqlite';

import type { SqlDatabase, SqlExecutor, SqlValue } from '../../ports/sqlDatabase';

export const openExpoSqliteDatabase = async (name = 'mandarin-de-calle.db'): Promise<SqlDatabase> => {
  const db = await SQLite.openDatabaseAsync(name);
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const executor = (target: SQLite.SQLiteDatabase): SqlExecutor => ({
    run: async (sql, params: readonly SqlValue[] = []) => {
      const result = await target.runAsync(sql, [...params]);
      return { changes: result.changes };
    },
    all: (sql, params: readonly SqlValue[] = []) => target.getAllAsync(sql, [...params]),
    first: async (sql, params: readonly SqlValue[] = []) => (await target.getFirstAsync(sql, [...params])) ?? null,
  });

  const self = executor(db);
  return {
    ...self,
    exec: (sql) => db.execAsync(sql),
    transaction: async (work) => {
      let result: Awaited<ReturnType<typeof work>> | undefined;
      // withTransactionAsync funciona en Android y web; la app tiene un solo escritor.
      await db.withTransactionAsync(async () => {
        result = await work(self);
      });
      return result as Awaited<ReturnType<typeof work>>;
    },
  };
};
