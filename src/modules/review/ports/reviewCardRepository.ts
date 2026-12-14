import type { Instant, ItemId, LearnerId, Result, SessionId } from '../../../shared';
import type { ReviewCard, ReviewLog } from '../domain/reviewCard';

export type StorageError = 'quota_exceeded' | 'io_error' | 'duplicate_log';

/** Dueño de las tarjetas y del registro de respuestas (módulo review). */
export interface ReviewCardRepository {
  /** Tarjetas no suspendidas con `due ≤ until`, de la más atrasada a la más reciente. */
  getDue(learnerId: LearnerId, until: Instant): Promise<readonly ReviewCard[]>;
  get(learnerId: LearnerId, itemId: ItemId): Promise<ReviewCard | null>;
  /** Ítems que ya tienen tarjeta (vistos), incluidas las suspendidas. */
  listSeenItemIds(learnerId: LearnerId): Promise<ReadonlySet<ItemId>>;
  /** Tarjetas no suspendidas que NO vencen hasta después de `after`, la última repasada primero. */
  listRecentNotDue(learnerId: LearnerId, after: Instant, limit: number): Promise<readonly ReviewCard[]>;
  /** Guarda la tarjeta y su respuesta en una sola operación: o las dos, o ninguna (RNF-11). */
  saveAnswer(card: ReviewCard, log: ReviewLog): Promise<Result<void, StorageError>>;
  setSuspended(learnerId: LearnerId, itemIds: readonly ItemId[], suspended: boolean): Promise<void>;
  /** Respuestas de una sesión, en orden: su número es el avance real de la sesión. */
  listAnswers(sessionId: SessionId): Promise<readonly ReviewLog[]>;
}
