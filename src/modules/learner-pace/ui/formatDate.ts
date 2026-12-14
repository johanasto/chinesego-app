// Fechas en español sin depender de Intl (no siempre está completo en Android).
import type { LocalDate } from '../../../shared';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** "2027-03-03" → "3 de marzo de 2027". */
export const formatLongDate = (date: LocalDate): string => {
  const [year, month, day] = date.split('-').map(Number);
  return `${day} de ${MONTHS[(month ?? 1) - 1]} de ${year}`;
};
