import { createEventBus } from './events';
import { seededRandom, shuffle } from './random';

describe('EventBus', () => {
  it('entrega el evento a todos los oyentes y permite desuscribirse', async () => {
    const bus = createEventBus<{ ping: number }>();
    const a = jest.fn();
    const b = jest.fn();
    const off = bus.on('ping', a);
    bus.on('ping', b);
    await bus.emit('ping', 1);
    off();
    await bus.emit('ping', 2);
    expect(a.mock.calls).toEqual([[1]]);
    expect(b.mock.calls).toEqual([[1], [2]]);
  });

  it('emitir sin oyentes no hace nada', async () => {
    await expect(createEventBus<{ ping: number }>().emit('ping', 1)).resolves.toBeUndefined();
  });

  it('un oyente que falla no impide a los demás', async () => {
    const bus = createEventBus<{ ping: number }>();
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const ok = jest.fn();
    bus.on('ping', () => {
      throw new Error('falla');
    });
    bus.on('ping', ok);
    await expect(bus.emit('ping', 1)).resolves.toBeUndefined();
    expect(ok).toHaveBeenCalledWith(1);
    spy.mockRestore();
  });
});

describe('aleatoriedad determinista', () => {
  it('misma semilla, misma secuencia; distinta semilla, distinta', () => {
    const a = seededRandom('x');
    const b = seededRandom('x');
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(shuffle([1, 2, 3, 4, 5, 6], 'x')).toEqual(shuffle([1, 2, 3, 4, 5, 6], 'x'));
    expect(shuffle([1, 2, 3, 4, 5, 6], 'x')).not.toEqual(shuffle([1, 2, 3, 4, 5, 6], 'y'));
  });

  it('shuffle conserva los elementos y no muta la entrada', () => {
    const input = [1, 2, 3, 4];
    const out = shuffle(input, 'z');
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4]);
  });

  it('los valores están en [0, 1)', () => {
    const r = seededRandom('rango');
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
