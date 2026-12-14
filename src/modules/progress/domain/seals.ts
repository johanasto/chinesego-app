// Sellos de unidad (RF-14, data-model §5 SealState). Un sello cuadrado de 北京 se estampa
// cuando el 80 % de los ítems de su unidad se recuerdan en un repaso posterior al aprendizaje.
import type { Instant, ItemId, LocalDate, UnitId } from '../../../shared';

/** Estado de un ítem para los sellos: qué día se aprendió y si se recordó en un día posterior. */
export type ItemProgress = { readonly itemId: ItemId; readonly learnedOn: LocalDate; readonly recalled: boolean };

/**
 * Una respuesta, vista desde los sellos. `remembered`: cualquier calificación salvo "otra vez".
 * `date`: día de estudio de la sesión.
 */
export type AnswerFact = { readonly itemId: ItemId; readonly remembered: boolean; readonly date: LocalDate };

export type SealStatus = 'upcoming' | 'in_progress' | 'stamped';
export type Seal = {
  readonly unitId: UnitId;
  readonly status: SealStatus;
  /** 0–1: fracción de ítems recordados en un repaso posterior. */
  readonly progress: number;
  readonly stampedAt: Instant | null;
};

/**
 * La primera respuesta es el aprendizaje. Solo cuenta como "recordado" un repaso de un día
 * posterior: practicarlo en la misma sesión (p. ej. decirlo en voz alta) aún no prueba memoria.
 * Cada repaso posterior dice si se recuerda ahora.
 */
export const applyAnswer = (prev: ItemProgress | null, answer: AnswerFact): ItemProgress => {
  if (!prev) return { itemId: answer.itemId, learnedOn: answer.date, recalled: false };
  if (answer.date <= prev.learnedOn) return prev;
  return { ...prev, recalled: answer.remembered };
};

/** Estampar con ≥ 80 %. Se compara con enteros (5·recordados ≥ 4·total) para evitar redondeos. */
const reachesThreshold = (recalled: number, total: number) => total > 0 && recalled * 5 >= total * 4;

export const evaluateSeal = (
  prev: Seal | null,
  unit: { readonly id: UnitId; readonly itemIds: readonly ItemId[] },
  items: ReadonlyMap<ItemId, ItemProgress>,
  now: Instant,
): Seal => {
  if (prev?.status === 'stamped') return prev;
  const states = unit.itemIds.map((id) => items.get(id)).filter((p): p is ItemProgress => p !== undefined);
  const recalled = states.filter((p) => p.recalled).length;
  const total = unit.itemIds.length;
  const progress = total > 0 ? recalled / total : 0;
  if (reachesThreshold(recalled, total)) return { unitId: unit.id, status: 'stamped', progress, stampedAt: now };
  return { unitId: unit.id, status: states.length > 0 ? 'in_progress' : 'upcoming', progress, stampedAt: null };
};

/** Lo que se dibuja: el primer sello empieza a medio estampar (avance de regalo); la regla real no cambia. */
export const visualProgress = (seal: Seal, isFirst: boolean): number => {
  if (seal.status === 'stamped') return 1;
  return isFirst ? Math.max(0.5, seal.progress) : seal.progress;
};
