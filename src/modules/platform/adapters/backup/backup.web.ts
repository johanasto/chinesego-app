// BackupPort en la web (research R5): descarga con Blob + <a download>; para importar,
// el selector de archivos del navegador y `file.text()`.
import * as DocumentPicker from 'expo-document-picker';

import { err, ok } from '../../../../shared';
import { MAX_BACKUP_BYTES } from '../../domain/backup';
import type { BackupPort } from '../../ports/backup';

export const createBackupFiles = (): BackupPort => ({
  exportTo: async (fileName, contents) => {
    try {
      const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      return ok(undefined);
    } catch {
      return err('write_failed');
    }
  },

  pickAndRead: async () => {
    const picked = await DocumentPicker.getDocumentAsync({ type: 'application/json,.json,text/plain' });
    if (picked.canceled) return err('cancelled');
    const file = picked.assets[0]?.file;
    if (!file) return err('unreadable');
    if (file.size > MAX_BACKUP_BYTES) return err('too_large'); // se rechaza sin leerlo (RNF-12)
    try {
      return ok(await file.text());
    } catch {
      return err('unreadable');
    }
  },
});
