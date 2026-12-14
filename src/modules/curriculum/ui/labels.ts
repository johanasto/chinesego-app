// Textos en español de las etiquetas del ítem (data-model.md §1). Siempre texto: nunca
// se informa solo con color (RNF-10).
import type { Item } from '../domain/item';

export const REGISTER_LABELS: Record<Item['register'], string> = {
  estandar: 'Estándar',
  neutro: 'Neutro',
  coloquial: 'Coloquial',
  internet: 'Jerga de internet',
};

export const REGION_LABELS: Record<Item['region'], string> = {
  general: 'Todo el país',
  norte: 'Norte',
  'norte-pekin': 'Norte (Pekín)',
  sur: 'Sur',
};

export const CURRENCY_LABELS: Record<Item['currency'], string> = {
  estable: 'De siempre',
  'de-moda': 'De moda',
  'en-declive': 'Pasando de moda',
};

export const STATUS_LABELS: Record<Item['reviewStatus'], string> = {
  'borrador-ia': 'Borrador de IA, sin revisar',
  'revisado-ia': 'Revisado por IA, pendiente de nativo',
  'revisado-humano': 'Revisado por una persona, pendiente de nativo',
  'verificado-nativo': 'Verificado por nativo',
};

export const STATUS_EXPLANATIONS: Record<Exclude<Item['reviewStatus'], 'verificado-nativo'>, string> = {
  'borrador-ia':
    'Este contenido lo escribió una IA y todavía no se ha revisado. Puede tener errores: tómalo con cautela.',
  'revisado-ia':
    'Lo escribió una IA y lo revisó un segundo modelo, pero aún no lo ha verificado un hablante nativo. Puede tener errores.',
  'revisado-humano':
    'Lo revisó una persona que no es hablante nativa. Aún falta la verificación de un nativo.',
};

export const levelLabel = (level: Item['level']): string => `HSK ${level}`;
