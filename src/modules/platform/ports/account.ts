// Puertos preparados para la v0.4 (principio IV). En la v0.1 tienen implementaciones
// locales y vacías: la app funciona igual, pero el día que haya cuentas no se rehace nada.
import type { LearnerId, Result } from '../../../shared';

export interface AuthPort {
  /** En la v0.1, el único estudiante local. */
  currentLearner(): Promise<LearnerId>;
}

export interface SyncPort {
  sync(): Promise<Result<void, 'not_available'>>;
}

export interface EntitlementsPort {
  has(feature: string): boolean;
}
