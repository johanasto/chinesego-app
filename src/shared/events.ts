// Bus de eventos de dominio en memoria (ADR 0006): un módulo reacciona a otro sin conocerlo.
export type EventMap = Record<string, unknown>;
export type Unsubscribe = () => void;

export type EventBus<E extends EventMap> = {
  on<K extends keyof E>(type: K, handler: (event: E[K]) => void | Promise<void>): Unsubscribe;
  emit<K extends keyof E>(type: K, event: E[K]): Promise<void>;
};

export const createEventBus = <E extends EventMap>(): EventBus<E> => {
  const handlers = new Map<keyof E, Set<(event: never) => void | Promise<void>>>();
  return {
    on: (type, handler) => {
      const set = handlers.get(type) ?? new Set();
      set.add(handler as (event: never) => void);
      handlers.set(type, set);
      return () => set.delete(handler as (event: never) => void);
    },
    emit: async (type, event) => {
      // Un oyente que falla no impide que los demás reciban el evento ni rompe al emisor.
      for (const handler of handlers.get(type) ?? []) {
        try {
          await (handler as (e: typeof event) => void | Promise<void>)(event);
        } catch (error) {
          console.error(`Oyente de "${String(type)}" falló`, error);
        }
      }
    },
  };
};
