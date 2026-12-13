// Prueba de contrato de ContentRepository (contracts/puertos.md) sobre el adaptador JSON,
// con datos de prueba en el formato real de los archivos y con la semilla del repositorio.
import fs from 'node:fs';
import path from 'node:path';

import { loadJsonContentRepository, type ContentPackData } from '../../src/modules/curriculum/adapters/jsonContentRepository';
import type { ContentRepository } from '../../src/modules/curriculum';
import { asItemId, isOk } from '../../src/shared';

const record = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  tipo: id.startsWith('w') ? 'palabra' : 'chunk',
  hanzi: '你好',
  pinyin: 'nǐ hǎo',
  pinyin_habla: 'ní hǎo',
  es: 'Hola',
  literal: 'tú bien',
  nivel: 1,
  registro: 'estandar',
  region: 'general',
  vigencia: 'estable',
  funcion: 'cortesia',
  uso: 'Saludo.',
  libro: '',
  estado: 'revisado-ia',
  fuente: 'autor',
  licencia: 'CC BY-SA 4.0',
  ...extra,
});

const unit = (id: string, orden: number, items: string[]) => ({ id, nivel: 1, orden, items, sello_ciudad: 'beijing', sello_lugar: '胡同' });

const pack: ContentPackData = {
  version: '0.1.0',
  items: [record('w0002'), record('w0001'), record('c001', { registro: 'coloquial', libro: '没关系' }), record('w0400', { nivel: 2 })],
  units: [unit('hsk1-u02', 2, ['c001']), unit('hsk1-u01', 1, ['w0001', 'w0002'])],
};

const load = (data: ContentPackData): ContentRepository => {
  const result = loadJsonContentRepository(data);
  if (!isOk(result)) throw new Error(JSON.stringify(result.error));
  return result.value;
};

describe('ContentRepository · JSON', () => {
  it('devuelve un ítem traducido al modelo del dominio', async () => {
    const item = await load(pack).getItem(asItemId('c001'));
    expect(item).toMatchObject({ kind: 'chunk', pinyinSpoken: 'ní hǎo', register: 'coloquial', bookEquivalent: '没关系' });
  });

  it('un id desconocido devuelve null', async () => {
    expect(await load(pack).getItem(asItemId('w9999'))).toBeNull();
  });

  it('lista los ítems del nivel en orden de unidad y posición', async () => {
    const ids = (await load(pack).listItems(1)).map((i) => i.id);
    expect(ids).toEqual(['w0001', 'w0002', 'c001']);
  });

  it('filtra por nivel y ordena las unidades', async () => {
    const repo = load(pack);
    expect((await repo.listItems(2)).map((i) => i.id)).toEqual(['w0400']);
    expect((await repo.listUnits(1)).map((u) => u.id)).toEqual(['hsk1-u01', 'hsk1-u02']);
    expect(await repo.contentVersion()).toBe('0.1.0');
  });

  it('libro vacío se traduce a "sin equivalente"', async () => {
    expect((await load(pack).getItem(asItemId('w0001')))?.bookEquivalent).toBeNull();
  });

  it.each([
    [{ nivel: 5 }, 'nivel'],
    [{ registro: 'jerga' }, 'registro'],
    [{ estado: 'aprobado' }, 'estado'],
    [{ hanzi: '' }, 'faltan hanzi'],
    [{ funcion: 'otra' }, 'función'],
  ])('rechaza el paquete con un registro inválido %p', (change, reason) => {
    const result = loadJsonContentRepository({ ...pack, items: [record('w0001', change)] , units: [] });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error[0]?.reason).toContain(reason);
  });

  it('rechaza ids repetidos y unidades con ítems inexistentes', () => {
    const duplicated = loadJsonContentRepository({ ...pack, items: [record('w0001'), record('w0001')], units: [] });
    expect(duplicated.ok).toBe(false);
    const orphan = loadJsonContentRepository({ ...pack, units: [unit('hsk1-u09', 9, ['w7777'])] });
    expect(orphan.ok).toBe(false);
  });

  it('carga la semilla del repositorio sin errores (paquete de desarrollo)', async () => {
    const seed = fs.readFileSync(path.join(__dirname, '../../content/seed/chunks-semilla.jsonl'), 'utf8');
    const items = seed.split('\n').filter(Boolean).map((line) => JSON.parse(line) as Record<string, unknown>);
    const repo = load({ version: 'semilla', items, units: [] });
    expect((await repo.listItems(1)).length).toBeGreaterThan(0);
  });
});
