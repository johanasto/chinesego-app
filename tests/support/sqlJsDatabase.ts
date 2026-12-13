// Adaptador de prueba: SQLite real en memoria con sql.js (WASM). Permite probar
// el SQL, las migraciones y la atomicidad sin teléfono (pruebas de integración).
import initSqlJs, { type Database } from 'sql.js';

import type { SqlDatabase, SqlExecutor, SqlValue } from '../../src/modules/platform/ports/sqlDatabase';

let sqlPromise: ReturnType<typeof initSqlJs> | undefined;

export const createSqlJsDatabase = async (): Promise<SqlDatabase & { raw: Database }> => {
  sqlPromise ??= initSqlJs();
  const SQL = await sqlPromise;
  const raw = new SQL.Database();
  raw.run('PRAGMA foreign_keys = ON;');

  const rows = <T>(sql: string, params: readonly SqlValue[]): T[] => {
    const statement = raw.prepare(sql);
    try {
      statement.bind([...params]);
      const out: T[] = [];
      while (statement.step()) out.push(statement.getAsObject() as T);
      return out;
    } finally {
      statement.free();
    }
  };

  const executor: SqlExecutor = {
    run: async (sql, params = []) => {
      raw.run(sql, [...params]);
      return { changes: raw.getRowsModified() };
    },
    all: async (sql, params = []) => rows(sql, params),
    first: async (sql, params = []) => rows<never>(sql, params)[0] ?? null,
  };

  let depth = 0;
  return {
    raw,
    ...executor,
    exec: async (sql) => {
      raw.exec(sql);
    },
    transaction: async (work) => {
      if (depth > 0) throw new Error('Transacciones anidadas no permitidas');
      depth++;
      raw.run('BEGIN;');
      try {
        const result = await work(executor);
        raw.run('COMMIT;');
        return result;
      } catch (error) {
        raw.run('ROLLBACK;');
        throw error;
      } finally {
        depth--;
      }
    },
  };
};
