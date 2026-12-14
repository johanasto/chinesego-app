// Android: la app está instalada y sus datos son suyos; no hay nada que pedir.
import type { InstallPort, PersistencePort } from '../ports/persistence';

export const createPersistence = (): PersistencePort => ({ requestPersistent: async () => true });

export const createInstall = (): InstallPort => ({
  hint: () => 'installed',
  prompt: async () => false,
  onChange: () => () => undefined,
});
