// Los créditos generados deben coincidir con lo que la app lleva de verdad (RF-03.3).
import pack from '../../content/packs/dev/pack.json';
import { credits } from './credits';

describe('créditos', () => {
  it('cuentan todos los ítems del paquete, con su fuente y licencia', () => {
    expect(credits.content.reduce((sum, c) => sum + c.items, 0)).toBe(pack.items.length);
    for (const item of pack.items) {
      expect(credits.content.some((c) => c.source === item.fuente && c.license === item.licencia)).toBe(true);
    }
  });

  it('nombran los tres sonidos y cada biblioteca tiene licencia', () => {
    expect(credits.sounds.files).toEqual(['pincel.wav', 'madera.wav', 'acorde.wav']);
    expect(credits.libraries.length).toBeGreaterThan(0);
    for (const lib of credits.libraries) expect(lib.license).not.toBe('sin licencia declarada');
  });
});
