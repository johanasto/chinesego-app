import { loadJsonContentRepository } from '../modules/curriculum/adapters/jsonContentRepository';
import { HSK1_DEFAULT_VOICE, HSK1_PACK, resolveHsk1Audio } from './hsk1Content';

describe('paquete HSK 1 incluido (T076b)', () => {
  it('carga sin errores, con sus voces y la de por defecto primero', async () => {
    const result = loadJsonContentRepository(HSK1_PACK);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const voices = await result.value.listVoices();
    expect(voices.map((v) => v.id)).toEqual(['kokoro-zf001', 'melo-zh', 'kokoro-yunxi', 'kokoro-yunjian']);
    expect(HSK1_DEFAULT_VOICE).toBe('kokoro-zf001');
    expect((await result.value.listItems(1)).length).toBeGreaterThan(300);
  });

  it('traduce archivo y voz a la clave del mapa de audio', () => {
    const map = { 'melo-zh/w147.opus': 7, 'kokoro-zf001/w147-e1.opus': 8 };
    expect(resolveHsk1Audio('audio/w147.opus', 'melo-zh', map)).toBe(7);
    expect(resolveHsk1Audio('audio/w147-e1.opus', 'kokoro-zf001', map)).toBe(8);
    expect(resolveHsk1Audio('audio/w147.opus', 'kokoro-yunjian', map)).toBeNull();
  });

  it('cada audio de la voz por defecto que pide el paquete está en el mapa', async () => {
    const result = loadJsonContentRepository(HSK1_PACK);
    if (!result.ok) throw new Error('paquete');
    const items = await result.value.listItems(1);
    const refs = items.flatMap((item) => [item.audio, ...item.examples.map((e) => e.audio)]).filter((a) => a !== null);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      for (const voice of Object.keys(ref.durationsMs)) expect(resolveHsk1Audio(ref.file, voice)).not.toBeNull();
    }
  });
});
