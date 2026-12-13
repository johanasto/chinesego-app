// Prueba de contrato (docs/estrategia-pruebas.md §4): el adaptador real y el doble
// cumplen las mismas reglas del puerto.
import { createFixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { systemClock } from '../../src/modules/platform/adapters/systemClock';
import type { ClockPort, IdPort } from '../../src/modules/platform/ports/clock';
import { toLocalDate } from '../../src/shared';

import { randomIds } from '../../src/modules/platform/adapters/randomIds';

// expo-crypto es nativo; en las pruebas se sustituye por el generador de Node.
jest.mock('expo-crypto', () => ({ randomUUID: () => globalThis.crypto.randomUUID() }));

const clockContract = (name: string, make: () => ClockPort) =>
  describe(`ClockPort · ${name}`, () => {
    it('today() es la fecha local de now()', () => {
      const clock = make();
      expect(clock.today()).toBe(toLocalDate(clock.now()));
    });
    it('now() no retrocede entre dos lecturas', () => {
      const clock = make();
      expect(clock.now()).toBeLessThanOrEqual(clock.now());
    });
  });

const idsContract = (name: string, make: () => IdPort) =>
  describe(`IdPort · ${name}`, () => {
    it('genera 1000 ids distintos y no vacíos', () => {
      const ids = make();
      const set = new Set(Array.from({ length: 1000 }, () => ids.newId()));
      expect(set.size).toBe(1000);
      expect([...set].every((id) => id.length > 0)).toBe(true);
    });
  });

clockContract('sistema', () => systemClock);
clockContract('fijo', () => createFixedClock(new Date(2026, 11, 13, 23, 59, 59).getTime()));
idsContract('aleatorio', () => randomIds);
idsContract('secuencial', () => createSequentialIds());

describe('reloj fijo', () => {
  it('cruza la medianoche al avanzar 1 s desde las 23:59:59', () => {
    const clock = createFixedClock(new Date(2026, 11, 13, 23, 59, 59).getTime());
    expect(clock.today()).toBe('2026-12-13');
    clock.advance(1000);
    expect(clock.today()).toBe('2026-12-14');
  });
});
