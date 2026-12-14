// Doble de prueba del BackupPort: guarda lo exportado y entrega el texto que se le dé.
import { err, ok, type Result } from '../../../../shared';
import { MAX_BACKUP_BYTES, type BackupError } from '../../domain/backup';
import type { BackupPort } from '../../ports/backup';

export const createFakeBackup = () => {
  const exported: { fileName: string; contents: string }[] = [];
  let next: Result<string, BackupError> = err('cancelled');
  let exportResult: Result<void, BackupError> = ok(undefined);
  const port: BackupPort = {
    exportTo: async (fileName, contents) => {
      if (exportResult.ok) exported.push({ fileName, contents });
      return exportResult;
    },
    pickAndRead: async () => {
      if (next.ok && new TextEncoder().encode(next.value).length > MAX_BACKUP_BYTES) return err('too_large');
      return next;
    },
  };
  return {
    port,
    exported,
    /** El próximo archivo que "elegirá" el usuario (o `null` si cancela). */
    willPick: (contents: string | null) => {
      next = contents === null ? err('cancelled') : ok(contents);
    },
    failExport: (error: BackupError | null) => {
      exportResult = error ? err(error) : ok(undefined);
    },
  };
};
