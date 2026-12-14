// Parte un ítem en sílabas (hanzi + pinyin + tono) para pintar cada tono con su color.
// Si no se puede emparejar con seguridad, devuelve un solo bloque sin color de tono
// (mejor sin color que con un color equivocado).
export type Tone = 1 | 2 | 3 | 4 | 5;
export type ItemSyllable = { readonly hanzi: string; readonly pinyin: string; readonly tone: Tone };

const MARKS: Record<string, Tone> = {};
for (const [tone, letters] of [
  [1, 'āēīōūǖĀĒĪŌŪǕ'],
  [2, 'áéíóúǘÁÉÍÓÚǗ'],
  [3, 'ǎěǐǒǔǚǍĚǏǑǓǙ'],
  [4, 'àèìòùǜÀÈÌÒÙǛ'],
] as const) {
  for (const letter of letters) MARKS[letter] = tone;
}

export const toneOf = (syllable: string): Tone => {
  for (const char of syllable) {
    const tone = MARKS[char];
    if (tone) return tone;
  }
  return 5;
};

const HAN = /\p{Script=Han}/u;

export const toSyllables = (hanzi: string, pinyin: string): ItemSyllable[] => {
  const chars = [...hanzi].filter((c) => HAN.test(c));
  const parts = pinyin
    .split(/\s+/)
    .map((p) => p.replace(/[^\p{L}]/gu, ''))
    .filter(Boolean);
  const out: ItemSyllable[] = [];
  let p = 0;
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i] as string;
    const next = chars[i + 1];
    const part = parts[p];
    if (part === undefined) return [{ hanzi, pinyin, tone: 5 }];
    // Erhua: "事儿" se lee "shìr" (una sílaba para dos caracteres), solo si quedan menos
    // sílabas que caracteres por emparejar.
    const fewerSyllablesThanChars = parts.length - p < chars.length - i;
    if (next === '儿' && /r$/.test(part) && fewerSyllablesThanChars) {
      out.push({ hanzi: `${char}儿`, pinyin: part, tone: toneOf(part) });
      i += 1;
    } else {
      out.push({ hanzi: char, pinyin: part, tone: toneOf(part) });
    }
    p += 1;
  }
  if (p !== parts.length || out.length === 0) return [{ hanzi, pinyin, tone: 5 }];
  return out;
};
