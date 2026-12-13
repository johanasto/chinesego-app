import type { ItemId, Result } from '../../../shared';
import type { Item, Level, Unit } from '../domain/item';

/**
 * Contenido de solo lectura (contracts/puertos.md). Elegir qué ítems son "nuevos" para un
 * estudiante combina contenido y repaso: eso es un caso de uso, no este puerto.
 */
export interface ContentRepository {
  getItem(id: ItemId): Promise<Item | null>;
  /** Ítems del nivel en orden de estudio (unidad, luego posición en la unidad). */
  listItems(level: Level): Promise<readonly Item[]>;
  listUnits(level: Level): Promise<readonly Unit[]>;
  contentVersion(): Promise<string>;
}

export type ContentLoadError = { readonly kind: 'invalid_record'; readonly id: string; readonly reason: string };
export type ContentLoadResult = Result<ContentRepository, readonly ContentLoadError[]>;
