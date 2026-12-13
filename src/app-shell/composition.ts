// Raíz de composición (ADR 0006): el único lugar que conoce los adaptadores concretos.
// Las pantallas reciben los servicios por contexto; las pruebas pasan dobles.
import { createLocalAuth, everythingIncluded, noSync } from '../modules/platform/adapters/localAccount';
import { randomIds } from '../modules/platform/adapters/randomIds';
import { openExpoSqliteDatabase } from '../modules/platform/adapters/sqlite/expoSqliteDatabase';
import { migrate } from '../modules/platform/adapters/sqlite/migrations';
import { systemClock } from '../modules/platform/adapters/systemClock';
import type { AuthPort, ClockPort, EntitlementsPort, IdPort, SqlDatabase, SyncPort } from '../modules/platform';
import { asLearnerId, type LearnerId } from '../shared';

export type AppServices = {
  readonly clock: ClockPort;
  readonly ids: IdPort;
  readonly db: SqlDatabase;
  readonly auth: AuthPort;
  readonly sync: SyncPort;
  readonly entitlements: EntitlementsPort;
};

export type Infrastructure = Pick<AppServices, 'clock' | 'ids' | 'db'>;

/** Arma los servicios a partir de la infraestructura (real o de prueba). */
export const composeServices = (infra: Infrastructure): AppServices => {
  // Se guarda la promesa para que dos peticiones simultáneas no creen dos estudiantes.
  let learner: Promise<LearnerId> | undefined;
  const currentLearner = () => {
    learner ??= ensureLocalLearner(infra).catch((error: unknown) => {
      learner = undefined;
      throw error;
    });
    return learner;
  };
  return { ...infra, auth: createLocalAuth(currentLearner), sync: noSync, entitlements: everythingIncluded };
};

/** Infraestructura real del teléfono o la web: abre SQLite y aplica migraciones. */
export const createProductionServices = async (): Promise<AppServices> => {
  const db = await openExpoSqliteDatabase();
  await migrate(db);
  return composeServices({ db, clock: systemClock, ids: randomIds });
};

// El estudiante local se crea la primera vez (data-model.md §2, Learner).
const ensureLocalLearner = async ({ db, clock, ids }: Infrastructure): Promise<LearnerId> => {
  const existing = await db.first<{ id: string }>('SELECT id FROM learner LIMIT 1;');
  if (existing) return asLearnerId(existing.id);
  const id = ids.newId();
  const now = clock.now();
  await db.run(
    'INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, ?, 1, ?);',
    [id, now, now],
  );
  return asLearnerId(id);
};
