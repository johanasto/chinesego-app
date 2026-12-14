// BackupPort en Android (research R5): el archivo se escribe en la caché y se entrega con
// la hoja de compartir (Drive, correo, Archivos…); para importar, el selector de archivos.
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { err, ok } from '../../../../shared';
import { MAX_BACKUP_BYTES } from '../../domain/backup';
import type { BackupPort } from '../../ports/backup';

export const createBackupFiles = (): BackupPort => ({
  exportTo: async (fileName, contents) => {
    try {
      const file = new File(Paths.cache, fileName);
      if (file.exists) file.delete();
      file.create();
      await file.write(contents);
      if (!(await Sharing.isAvailableAsync())) return err('write_failed');
      await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Guardar mi respaldo' });
      return ok(undefined);
    } catch {
      return err('write_failed');
    }
  },

  pickAndRead: async () => {
    const picked = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
    if (picked.canceled) return err('cancelled');
    const asset = picked.assets[0];
    if (!asset) return err('cancelled');
    const file = new File(asset.uri);
    const size = asset.size ?? file.size ?? 0;
    try {
      if (size > MAX_BACKUP_BYTES) return err('too_large'); // se rechaza sin leerlo (RNF-12)
      return ok(await file.text());
    } catch {
      return err('unreadable');
    } finally {
      try {
        file.delete(); // la copia en caché ya no hace falta
      } catch {
        // si no se puede borrar, la caché se limpia sola
      }
    }
  },
});
