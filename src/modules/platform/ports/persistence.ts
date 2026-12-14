// Puertos de la web instalable (RNF-01, RNF-07). En Android no hacen nada: la app ya está
// instalada y sus datos no los borra el navegador.

export interface PersistencePort {
  /** Pide al navegador que no borre los datos aunque falte espacio. true = concedido. */
  requestPersistent(): Promise<boolean>;
}

/**
 * Cómo sugerir instalar la web:
 * - installed: ya se abre como app instalada (o es la app de Android);
 * - prompt: el navegador ofrece su botón de instalar;
 * - ios: en iPhone/iPad, Compartir → "Añadir a pantalla de inicio";
 * - browser_menu: desde el menú del navegador.
 */
export type InstallHint = 'installed' | 'prompt' | 'ios' | 'browser_menu';

export interface InstallPort {
  hint(): InstallHint;
  /** Abre el diálogo del navegador (solo con `prompt`). true = el usuario aceptó. */
  prompt(): Promise<boolean>;
  onChange(listener: () => void): () => void;
}
