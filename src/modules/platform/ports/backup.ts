// Puerto de respaldo (research R5): solo mueve texto entre la app y un archivo del usuario.
// El contenido NO se valida aquí: lo hace el dominio (domain/backup.ts) después.
import type { Result } from '../../../shared';
import type { BackupError } from '../domain/backup';

export interface BackupPort {
  /** Entrega el archivo al usuario: hoja de compartir en Android, descarga en la web. */
  exportTo(fileName: string, contents: string): Promise<Result<void, BackupError>>;
  /** El usuario elige un archivo; se rechaza sin leerlo si pasa de 20 MB. */
  pickAndRead(): Promise<Result<string, BackupError>>;
}
