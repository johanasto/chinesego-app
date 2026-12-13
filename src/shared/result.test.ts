import { err, isErr, isOk, map, ok, unwrapOr } from './result';

describe('Result', () => {
  it('ok guarda el valor y se reconoce como éxito', () => {
    const result = ok(5);
    expect(isOk(result)).toBe(true);
    expect(isErr(result)).toBe(false);
    expect(unwrapOr(result, 0)).toBe(5);
  });

  it('err guarda el error tipado y usa el valor por defecto', () => {
    const result = err('io_error' as const);
    expect(isErr(result)).toBe(true);
    expect(unwrapOr(result, 0)).toBe(0);
    if (isErr(result)) expect(result.error).toBe('io_error');
  });

  it('map transforma solo los éxitos', () => {
    expect(map(ok(2), (n) => n * 3)).toEqual(ok(6));
    expect(map(err('x'), (n: number) => n * 3)).toEqual(err('x'));
  });
});
