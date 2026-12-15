// API pública del módulo "curriculum": contenido de solo lectura.
export {
  isColloquial,
  isSlang,
  needsStatusNotice,
  type AudioRef,
  type Example,
  type Item,
  type ItemFunction,
  type ItemKind,
  type Level,
  type Register,
  type ReviewStatus,
  type Unit,
  type Voice,
  type VoiceGender,
} from './domain/item';
export { FADE_AFTER_SUCCESSES, pinyinVisibility, type PinyinMode } from './domain/pinyinVisibility';
export { toneOf, toSyllables, type ItemSyllable, type Tone } from './domain/syllables';
export type { ContentLoadError, ContentLoadResult, ContentRepository } from './ports/contentRepository';
export { ItemTags } from './ui/ItemTags';
export { StatusNotice } from './ui/StatusNotice';
export { CURRENCY_LABELS, REGION_LABELS, REGISTER_LABELS, STATUS_LABELS } from './ui/labels';
export { ItemCard } from './ui/ItemCard';
