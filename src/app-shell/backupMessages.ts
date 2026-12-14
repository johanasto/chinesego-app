// Textos del respaldo (US8): cada motivo de rechazo se dice claro y siempre se tranquiliza
// con que no se ha tocado nada (RF-12, escenario 2). El texto del archivo nunca se muestra.
import type { BackupError } from '../modules/platform';

const UNTOUCHED = 'Tus datos actuales no se han tocado.';

export const backupErrorMessage = (error: BackupError, action: 'export' | 'import'): string | null => {
  switch (error) {
    case 'cancelled':
      return null;
    case 'too_large':
      return `El archivo pesa más de 20 MB, así que no es un respaldo de esta app. ${UNTOUCHED}`;
    case 'unreadable':
      return `No se pudo leer el archivo: está dañado o no es un respaldo. ${UNTOUCHED}`;
    case 'invalid_schema':
      return `Este archivo no es un respaldo de Mandarín de Calle o le faltan datos. ${UNTOUCHED}`;
    case 'newer_format':
      return `Este respaldo es de una versión más nueva de la app. Actualiza la app y vuelve a intentarlo. ${UNTOUCHED}`;
    case 'write_failed':
      return action === 'export'
        ? 'No se pudo crear el archivo de respaldo. Inténtalo de nuevo.'
        : `No se pudo guardar el respaldo en este dispositivo. ${UNTOUCHED}`;
  }
};
