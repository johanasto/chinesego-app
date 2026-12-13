// Puerto mínimo de base de datos SQL (ADR 0002). Lo implementan expo-sqlite (app)
// y sql.js (pruebas de integración), para probar el SQL real sin teléfono.
export type SqlValue = string | number | null;

export interface SqlExecutor {
  run(sql: string, params?: readonly SqlValue[]): Promise<{ changes: number }>;
  all<T>(sql: string, params?: readonly SqlValue[]): Promise<T[]>;
  first<T>(sql: string, params?: readonly SqlValue[]): Promise<T | null>;
}

export interface SqlDatabase extends SqlExecutor {
  /** Ejecuta varias sentencias sin parámetros (migraciones). */
  exec(sql: string): Promise<void>;
  /**
   * Todo o nada (RNF-11): si `work` lanza un error, se deshace todo y el error se propaga.
   * Las escrituras dentro de `work` deben usar `tx`.
   */
  transaction<T>(work: (tx: SqlExecutor) => Promise<T>): Promise<T>;
}
