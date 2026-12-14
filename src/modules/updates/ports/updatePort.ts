// Puerto de actualizaciones (contracts/puertos.md, RF-17a, RF-17c).
import type { UpdateStatus } from '../domain/updateStatus';

export interface UpdatePort {
  /** Estado actual, sin esperar a la red: sirve también sin conexión. */
  status(): UpdateStatus;
  /** Busca una versión nueva y, si la hay, la descarga. Sin conexión no hace nada. */
  check(): Promise<void>;
  /** Aplica la versión descargada reiniciando la app. */
  applyAndRestart(): Promise<void>;
  onStatusChange(listener: (status: UpdateStatus) => void): () => void;
}
