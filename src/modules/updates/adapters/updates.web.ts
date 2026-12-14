// UpdatePort en la web con el service worker generado por Workbox (ADR 0004, RF-17a).
// La versión nueva se descarga sola en segundo plano; al pulsar "Reiniciar" se activa
// (mensaje SKIP_WAITING, que el service worker de Workbox entiende) y se recarga.
import { createUpdateStore } from '../application/updateStore';
import type { UpdatePort } from '../ports/updatePort';

type Options = { scriptUrl?: string; enabled?: boolean };

export const createUpdates = ({ scriptUrl = '/sw.js', enabled = process.env.NODE_ENV === 'production' }: Options = {}): UpdatePort => {
  const store = createUpdateStore();
  const sw = typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? navigator.serviceWorker : null;

  const watch = (registration: ServiceWorkerRegistration) => {
    // Una versión ya descargada en una visita anterior espera su turno.
    if (registration.waiting && sw?.controller) {
      store.send('found');
      store.send('downloaded');
    }
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      // Sin controlador es la primera instalación: no es una actualización.
      if (!worker || !sw?.controller) return;
      store.send('found');
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') store.send('downloaded');
        else if (worker.state === 'redundant') store.send('failed');
      });
    });
    return registration;
  };

  const ready: Promise<ServiceWorkerRegistration | null> =
    sw && enabled ? sw.register(scriptUrl).then(watch, () => null) : Promise.resolve(null);

  return {
    status: store.status,
    onStatusChange: store.subscribe,
    check: async () => {
      try {
        await (await ready)?.update();
      } catch {
        // sin conexión: se queda como está
      }
    },
    applyAndRestart: async () => {
      const waiting = (await ready)?.waiting;
      if (!waiting || !sw) return;
      sw.addEventListener('controllerchange', () => window.location.reload(), { once: true });
      waiting.postMessage({ type: 'SKIP_WAITING' });
    },
  };
};
