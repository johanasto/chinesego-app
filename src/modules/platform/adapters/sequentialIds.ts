import type { IdPort } from '../ports/clock';

/** Doble de prueba: ids deterministas (`id-1`, `id-2`…). */
export const createSequentialIds = (prefix = 'id'): IdPort => {
  let counter = 0;
  return { newId: () => `${prefix}-${++counter}` };
};
