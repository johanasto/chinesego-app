// ContentRepository sobre el JSON empaquetado en la app (ADR 0002: el contenido se carga
// en memoria; es pequeño). Los registros inválidos se informan y no se publican.
import { err, isOk, ok, type ItemId } from '../../../shared';
import type { Item, Level, Unit, Voice } from '../domain/item';
import type { ContentLoadError, ContentLoadResult, ContentRepository } from '../ports/contentRepository';
import { itemFromRecord, unitFromRecord, voiceFromRecord } from './contentRecord';

export type ContentPackData = {
  readonly version: string;
  readonly items: readonly Record<string, unknown>[];
  readonly units: readonly Record<string, unknown>[];
  /** voces.json (RF-11.2); el paquete de desarrollo no trae audio ni voces. */
  readonly voices?: readonly Record<string, unknown>[];
};

export const loadJsonContentRepository = (pack: ContentPackData): ContentLoadResult => {
  const errors: ContentLoadError[] = [];
  const items = new Map<string, Item>();
  for (const record of pack.items) {
    const result = itemFromRecord(record);
    const id = String(record.id ?? '?');
    if (!isOk(result)) errors.push({ kind: 'invalid_record', id, reason: result.error });
    else if (items.has(id)) errors.push({ kind: 'invalid_record', id, reason: 'id repetido' });
    else items.set(id, result.value);
  }
  const units: Unit[] = [];
  for (const record of pack.units) {
    const result = unitFromRecord(record);
    if (!isOk(result)) {
      errors.push({ kind: 'invalid_record', id: String(record.id ?? '?'), reason: result.error });
      continue;
    }
    const unknown = result.value.itemIds.filter((id) => !items.has(id));
    if (unknown.length > 0) errors.push({ kind: 'invalid_record', id: result.value.id, reason: `ítems inexistentes: ${unknown.join(', ')}` });
    else units.push(result.value);
  }
  const voices: Voice[] = [];
  for (const record of pack.voices ?? []) {
    const result = voiceFromRecord(record);
    if (!isOk(result)) errors.push({ kind: 'invalid_record', id: String(record.id ?? '?'), reason: result.error });
    else voices.push(result.value);
  }
  const defaults = voices.filter((v) => v.isDefault).length;
  if (voices.length > 0 && defaults !== 1) {
    errors.push({ kind: 'invalid_record', id: 'voces.json', reason: `debe haber una sola voz por defecto (hay ${defaults})` });
  }
  if (errors.length > 0) return err(errors);
  voices.sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  units.sort((a, b) => a.level - b.level || a.order - b.order);
  const position = new Map<string, number>();
  units.forEach((unit, u) => unit.itemIds.forEach((id, i) => position.set(id, u * 1000 + i)));
  // Sin unidad (paquete de desarrollo): al final, en el orden del archivo.
  const fileOrder = [...items.keys()];
  const order = (item: Item) => position.get(item.id) ?? 1_000_000 + fileOrder.indexOf(item.id);

  const repository: ContentRepository = {
    getItem: async (id: ItemId) => items.get(id) ?? null,
    listItems: async (level: Level) => [...items.values()].filter((i) => i.level === level).sort((a, b) => order(a) - order(b)),
    listUnits: async (level: Level) => units.filter((u) => u.level === level),
    contentVersion: async () => pack.version,
    listVoices: async () => voices,
  };
  return ok(repository);
};
