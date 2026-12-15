// Modelo de contenido del dominio (data-model.md §1). Nombres en inglés según el glosario;
// el adaptador traduce desde el formato de los archivos (campos en español).
import type { ItemId, UnitId } from '../../../shared';

export type Level = 1 | 2 | 3 | 4;
export type ItemKind = 'word' | 'chunk';
export type Register = 'estandar' | 'neutro' | 'coloquial' | 'internet';
export type Region = 'general' | 'norte' | 'norte-pekin' | 'sur';
export type Currency = 'estable' | 'de-moda' | 'en-declive';
export type ReviewStatus = 'borrador-ia' | 'revisado-ia' | 'revisado-humano' | 'verificado-nativo';
export type ItemFunction =
  | 'reaccion'
  | 'acuerdo'
  | 'muletilla'
  | 'conector'
  | 'cortesia'
  | 'situacional'
  | 'particula'
  | 'tratamiento'
  | 'chengyu';

/** Audio sintético en varias voces (RF-11.2): `durationsMs` dice en qué voces existe. */
export type AudioRef = {
  readonly file: string;
  readonly durationsMs: Readonly<Record<string, number>>;
  readonly synthetic: true;
};

export type VoiceGender = 'mujer' | 'hombre';

/** Una voz del paquete (content/packs/<paquete>/voces.json). */
export type Voice = {
  readonly id: string;
  readonly name: string;
  readonly gender: VoiceGender;
  readonly engine: string;
  readonly license: string;
  readonly isDefault: boolean;
};

export type Example = {
  readonly hanzi: string;
  readonly pinyin: string;
  readonly pinyinSpoken: string;
  readonly es: string;
  readonly source: string;
  readonly license: string;
  readonly audio: AudioRef | null;
};

export type Item = {
  readonly id: ItemId;
  readonly kind: ItemKind;
  readonly hanzi: string;
  readonly pinyin: string;
  readonly pinyinSpoken: string;
  readonly es: string;
  readonly literal: string;
  readonly usage: string;
  readonly bookEquivalent: string | null;
  readonly level: Level;
  readonly levelException: string | null;
  readonly register: Register;
  readonly region: Region;
  readonly currency: Currency;
  readonly function: ItemFunction | null;
  readonly reviewStatus: ReviewStatus;
  readonly reviewedAt: string | null;
  readonly source: string;
  readonly license: string;
  readonly audio: AudioRef | null; // null solo en el paquete de desarrollo (semilla sin audio)
  readonly examples: readonly Example[];
  readonly unitId: UnitId | null;
};

export type Unit = {
  readonly id: UnitId;
  readonly level: Level;
  readonly order: number;
  readonly itemIds: readonly ItemId[];
  readonly sealCity: 'beijing';
  readonly sealPlace: string;
};

/** RF-11: la jerga de internet se puede apagar. */
export const isSlang = (item: Item): boolean => item.register === 'internet';

/** RF-03.1: proporción estándar/coloquial. Coloquial = coloquial o internet. */
export const isColloquial = (item: Item): boolean => item.register === 'coloquial' || item.register === 'internet';

/** RF-03.2: todo lo que no esté verificado por un nativo muestra su estado. */
export const needsStatusNotice = (item: Item): boolean => item.reviewStatus !== 'verificado-nativo';
