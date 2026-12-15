// Los créditos generados deben coincidir con lo que la app lleva de verdad (RF-03.3).
import items from '../../content/packs/hsk1/items.json';
import voices from '../../content/packs/hsk1/voces.json';
import { credits } from './credits';

describe('créditos', () => {
  it('cuentan todos los ítems y ejemplos del paquete, con su fuente y licencia', () => {
    const texts = items.length + items.reduce((sum, item) => sum + item.ejemplos.length, 0);
    expect(credits.content.reduce((sum, c) => sum + c.items, 0)).toBe(texts);
    for (const item of items) {
      expect(credits.content.some((c) => c.source === item.fuente && c.license === item.licencia)).toBe(true);
    }
  });

  it('nombran cada voz con su motor y licencia (RF-11.2)', () => {
    expect(credits.voices).toEqual(voices.map((v) => ({ name: v.nombre, engine: v.motor, license: v.licencia })));
  });

  it('nombran los tres sonidos y cada biblioteca tiene licencia', () => {
    expect(credits.sounds.files).toEqual(['pincel.wav', 'madera.wav', 'acorde.wav']);
    expect(credits.libraries.length).toBeGreaterThan(0);
    for (const lib of credits.libraries) expect(lib.license).not.toBe('sin licencia declarada');
  });
});
