import { asItemId } from '../../../shared';
import { isColloquial, isSlang, needsStatusNotice, type Item } from './item';

const base: Item = {
  id: asItemId('c001'),
  kind: 'chunk',
  hanzi: '没事儿',
  pinyin: 'méi shìr',
  pinyinSpoken: 'méi shìr',
  es: 'Tranqui',
  literal: 'no hay asunto',
  usage: '…',
  bookEquivalent: '没关系',
  level: 1,
  levelException: null,
  register: 'coloquial',
  region: 'norte',
  currency: 'estable',
  function: 'reaccion',
  reviewStatus: 'revisado-ia',
  reviewedAt: null,
  source: 'autor',
  license: 'CC BY-SA 4.0',
  audio: null,
  examples: [],
  unitId: null,
};

describe('reglas del ítem', () => {
  it.each([
    ['estandar', false, false],
    ['neutro', false, false],
    ['coloquial', true, false],
    ['internet', true, true],
  ] as const)('registro %s → coloquial %s, jerga %s', (register, colloquial, slang) => {
    const item = { ...base, register };
    expect(isColloquial(item)).toBe(colloquial);
    expect(isSlang(item)).toBe(slang);
  });

  it.each([
    ['borrador-ia', true],
    ['revisado-ia', true],
    ['revisado-humano', true],
    ['verificado-nativo', false],
  ] as const)('estado %s → aviso %s (RF-03.2)', (reviewStatus, notice) => {
    expect(needsStatusNotice({ ...base, reviewStatus })).toBe(notice);
  });
});
