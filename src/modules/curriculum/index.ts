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
} from './domain/item';
export type { ContentLoadError, ContentLoadResult, ContentRepository } from './ports/contentRepository';
