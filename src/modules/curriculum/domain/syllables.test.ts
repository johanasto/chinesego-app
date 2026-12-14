import { toneOf, toSyllables } from './syllables';

describe('toneOf', () => {
  it.each([
    ['mā', 1],
    ['má', 2],
    ['mǎ', 3],
    ['mà', 4],
    ['ma', 5],
    ['lǜ', 4],
    ['nǚ', 3],
  ] as const)('%s → %d', (s, tone) => expect(toneOf(s)).toBe(tone));
});

describe('toSyllables', () => {
  it('empareja carácter a carácter', () => {
    expect(toSyllables('你好', 'nǐ hǎo')).toEqual([
      { hanzi: '你', pinyin: 'nǐ', tone: 3 },
      { hanzi: '好', pinyin: 'hǎo', tone: 3 },
    ]);
  });

  it('erhua: 没事儿 → méi + shìr', () => {
    expect(toSyllables('没事儿', 'méi shìr').map((s) => s.hanzi)).toEqual(['没', '事儿']);
  });

  it('儿 que se lee aparte (女儿 nǚ ér) no se fusiona', () => {
    expect(toSyllables('女儿', 'nǚ ér').map((s) => s.hanzi)).toEqual(['女', '儿']);
  });

  it('ignora la puntuación', () => {
    expect(toSyllables('好吧！', 'hǎo ba!')).toEqual([
      { hanzi: '好', pinyin: 'hǎo', tone: 3 },
      { hanzi: '吧', pinyin: 'ba', tone: 5 },
    ]);
  });

  it('si no cuadra, un solo bloque sin color de tono', () => {
    expect(toSyllables('那个', 'nàge')).toEqual([{ hanzi: '那个', pinyin: 'nàge', tone: 5 }]);
    expect(toSyllables('你好', 'nǐ hǎo ma')).toEqual([{ hanzi: '你好', pinyin: 'nǐ hǎo ma', tone: 5 }]);
    expect(toSyllables('', '')).toEqual([{ hanzi: '', pinyin: '', tone: 5 }]);
  });
});
