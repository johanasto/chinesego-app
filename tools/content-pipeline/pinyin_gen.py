"""Generador de pinyin (T023, ADR 0007).

Produce dos lecturas por ítem:
- pinyin (de diccionario): tonos de base, tono neutro de diccionario y cambios de 一 y 不.
- pinyin_habla: además, el cambio 3-3 y las lecturas habladas de overrides.json.

Por qué no basta pypinyin: no aplica el 3-3 en todas las palabras (老虎, 我很好), no conoce
muchos tonos neutros (谢谢, 对不起) y separa el erhua (没事儿 → shì ér). Este módulo usa
pypinyin solo como diccionario de base y aplica reglas propias, probadas en tests/.

Formato de salida: una sílaba por carácter, separadas por espacios; el 儿 del erhua se pega
a la sílaba anterior (méi shìr).
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
import unicodedata
from dataclasses import dataclass

from pypinyin import Style, lazy_pinyin

HERE = pathlib.Path(__file__).resolve().parent
OVERRIDES_FILE = HERE / "overrides.json"

CJK = re.compile(r"[㐀-鿿]")
NUMERALS = set("零一二三四五六七八九十百千万两")
# 一 conserva el tono 1 en ordinales y fechas: 第一, 一月, 十一, 一号…
YI_KEEPS_TONE1_AFTER = NUMERALS | {"第"}
# …pero 一百, 一千, 一万 cambian (yìbǎi, yìqiān, yíwàn): ahí 一 es una cantidad, no un dígito suelto.
# 年 no está: 一年 es «un año» (yì nián). Los años escritos con dígitos (二零一一年) ya
# conservan el tono por el numeral anterior; 一年级 (primer grado) va aparte.
YI_KEEPS_TONE1_BEFORE = (NUMERALS - set("百千万")) | set("月号日楼层")
YI_KEEPS_TONE1_WORDS = ("一年级",)
# 儿 silábico (no es erhua): 儿子, 女儿…
SYLLABIC_ER_WORDS = ("儿子", "儿童", "女儿", "婴儿", "幼儿", "孤儿", "健儿", "胎儿", "儿女", "儿科")

TONE_MARKS = {
    "a": "āáǎà", "e": "ēéěè", "i": "īíǐì", "o": "ōóǒò", "u": "ūúǔù", "ü": "ǖǘǚǜ",
}


@dataclass
class Syllable:
    char: str
    base: str  # sin tono, con ü
    tone: int  # 1–4, 5 = neutro

    def numbered(self) -> str:
        return f"{self.base}{self.tone}"


# ---------- Conversión ----------

def mark(base: str, tone: int) -> str:
    """'hao', 3 → 'hǎo'. Regla: a/e llevan la marca; en 'ou', la o; si no, la última vocal."""
    if tone == 5:
        return base
    for vowel in ("a", "e"):
        if vowel in base:
            return base.replace(vowel, TONE_MARKS[vowel][tone - 1], 1)
    if "ou" in base:
        return base.replace("o", TONE_MARKS["o"][tone - 1], 1)
    for index in range(len(base) - 1, -1, -1):
        if base[index] in TONE_MARKS:
            return base[:index] + TONE_MARKS[base[index]][tone - 1] + base[index + 1:]
    return base  # sílabas nasales sin vocal (ng, m)


def split_numbered(numbered: str) -> tuple[str, int]:
    match = re.fullmatch(r"([a-zü:v]+?)([1-5])?", numbered.lower())
    if not match:
        raise ValueError(f"sílaba no válida: {numbered!r}")
    base = match.group(1).replace("u:", "ü").replace("v", "ü")
    return base, int(match.group(2) or 5)


# ---------- Excepciones curadas ----------

def load_overrides(path: pathlib.Path = OVERRIDES_FILE) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    return {"diccionario": data.get("diccionario", {}), "habla": data.get("habla", {})}


def apply_overrides(text: str, syllables: list[Syllable], table: dict[str, str]) -> None:
    """Sustituye lecturas por frases (la más larga primero). Valores en tonos numéricos."""
    for phrase in sorted(table, key=len, reverse=True):
        readings = table[phrase].split()
        if len(readings) != len(phrase):
            raise ValueError(f"overrides: {phrase!r} tiene {len(phrase)} caracteres y {len(readings)} lecturas")
        start = text.find(phrase)
        while start != -1:
            for offset, reading in enumerate(readings):
                base, tone = split_numbered(reading)
                syllables[start + offset].base, syllables[start + offset].tone = base, tone
            start = text.find(phrase, start + len(phrase))


# ---------- Reglas ----------

def base_syllables(text: str) -> list[Syllable]:
    chars = [c for c in text if CJK.match(c)]
    readings = lazy_pinyin("".join(chars), style=Style.TONE3, neutral_tone_with_five=True)
    if len(readings) != len(chars):
        raise ValueError(f"pypinyin devolvió {len(readings)} lecturas para {len(chars)} caracteres en {text!r}")
    out = []
    for char, reading in zip(chars, readings):
        base, tone = split_numbered(reading)
        out.append(Syllable(char, base, tone))
    return out


def apply_yi_bu(syllables: list[Syllable]) -> None:
    """一: 2 antes de tono 4; 4 antes de 1/2/3; 1 al final y en ordinales. 不: 2 antes de tono 4."""
    for index, syllable in enumerate(syllables):
        nxt = syllables[index + 1] if index + 1 < len(syllables) else None
        prev = syllables[index - 1] if index > 0 else None
        if syllable.char == "一":
            following = "".join(s.char for s in syllables[index : index + 3])
            ordinal = (
                (prev is not None and prev.char in YI_KEEPS_TONE1_AFTER)
                or (nxt is not None and nxt.char in YI_KEEPS_TONE1_BEFORE)
                or following.startswith(YI_KEEPS_TONE1_WORDS)
            )
            if nxt is None or ordinal:
                syllable.tone = 1  # final, ordinal o fecha (pypinyin a veces ya lo cambió)
            elif syllable.tone == 1:
                syllable.tone = 2 if nxt.tone == 4 else 4
        elif syllable.char == "不" and syllable.tone == 4 and nxt is not None and nxt.tone == 4:
            syllable.tone = 2


def apply_third_tone(syllables: list[Syllable]) -> None:
    """3-3: en una serie de terceros tonos, todos menos el último pasan a 2 (regla simplificada)."""
    index = 0
    while index < len(syllables):
        end = index
        while end + 1 < len(syllables) and syllables[index].tone == 3 and syllables[end + 1].tone == 3:
            end += 1
        for k in range(index, end):
            syllables[k].tone = 2
        index = end + 1


def merge_erhua(text: str, syllables: list[Syllable]) -> list[tuple[str, int]]:
    """Pega el 儿 no silábico a la sílaba anterior: shì + ér → shìr."""
    out: list[tuple[str, int]] = []
    syllabic_positions = {m.start() + w.index("儿") for w in SYLLABIC_ER_WORDS for m in re.finditer(w, text)}
    char_positions = [i for i, c in enumerate(text) if CJK.match(c)]
    for index, syllable in enumerate(syllables):
        is_erhua = syllable.char == "儿" and index > 0 and char_positions[index] not in syllabic_positions
        if is_erhua:
            base, tone = out[-1]
            out[-1] = (base + "r", tone)
        else:
            out.append((syllable.base, syllable.tone))
    return out


def render(parts: list[tuple[str, int]]) -> str:
    return " ".join(mark(base, tone) for base, tone in parts)


def generate(text: str, overrides: dict | None = None) -> tuple[str, str]:
    """Devuelve (pinyin de diccionario, pinyin hablado)."""
    overrides = overrides if overrides is not None else load_overrides()
    text = unicodedata.normalize("NFC", text)
    clean = "".join(c for c in text if CJK.match(c))

    dictionary = base_syllables(clean)
    apply_overrides(clean, dictionary, overrides["diccionario"])
    apply_yi_bu(dictionary)

    spoken = [Syllable(s.char, s.base, s.tone) for s in dictionary]
    apply_overrides(clean, spoken, overrides["habla"])
    apply_third_tone(spoken)

    return render(merge_erhua(clean, dictionary)), render(merge_erhua(clean, spoken))


def main(argv: list[str]) -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    for text in argv:
        dictionary, spoken = generate(text)
        print(f"{text}\t{dictionary}\t{spoken}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
