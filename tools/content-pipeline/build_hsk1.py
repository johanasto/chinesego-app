"""Constructor del paquete HSK 1 (T073, RF-03.1). Todo el resultado es BORRADOR DE IA.

Uso:
    python build_hsk1.py          # escribe content/packs/hsk1/{items,units}.json y LICENSES.md e imprime un informe

Junta:
- el temario HSK 2025 (palabra, pinyin oficial, nivel) de data/raw/ (python sources.py download);
- el glosario en español, los chunks y las unidades redactados en drafts/;
- la semilla (content/seed/), para los chunks c001–c026 que sí son de nivel 1;
- un ejemplo por ítem: de Tatoeba si hay uno corto, simplificado y fácil; si no, el redactado en drafts/.

El nivel de un chunk se calcula: es el de su palabra más difícil del temario. Si pasa de 1, el chunk
solo entra con nivel_excepcion y su motivo. El pinyin de las palabras es el oficial del temario; el
hablado aplica a esos mismos tonos el 3-3 y las lecturas de overrides.json.
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
import unicodedata
from collections import Counter
from dataclasses import dataclass, field

import pinyin_gen as pg
from sources import CedictEntry, HskWord, parse_cedict, parse_hsk_vocab, parse_tatoeba_links, parse_tatoeba_sentences, read_raw

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DRAFTS = HERE / "drafts"
SEED = ROOT / "content" / "seed" / "chunks-semilla.jsonl"
OUT = ROOT / "content" / "packs" / "hsk1"
VOICES_FILE = HERE / "voces.json"  # voces del paquete (RF-11.2); se copia a content/packs/hsk1/

LEVEL_COST = 0.4  # coste extra por cada nivel por encima de 1 al segmentar
UNKNOWN = 99  # carácter que no forma ninguna palabra del temario (nombres, palabras raras)
CJK = re.compile(r"[㐀-鿿]")
LATIN_OR_DIGIT = re.compile(r"[A-Za-z0-9０-９Ａ-Ｚａ-ｚ]")
MAX_EXAMPLE_CHARS = 14
EASY_LEVEL = 2  # un ejemplo de nivel > 2 lleva una duda para el revisor

PROPER_NOUNS = {"北京": "Běijīng", "王": "Wáng", "李明": "Lǐ Míng", "王小明": "Wáng Xiǎomíng", "小雨": "Xiǎoyǔ"}
PUNCTUATION = {"，": ",", "、": ",", "：": ",", "；": ",", "。": ".", "！": "!", "？": "?", "……": "…", "——": "-",
               ",": ",", ".": ".", "!": "!", "?": "?", "…": "…"}
SENTENCE_END = {".", "!", "?"}

WORD_SOURCE = "Temario HSK 2025 (ofou/hsk) + borrador IA"
DRAFT_SOURCE = "borrador IA"
DRAFT_LICENSE = "CC BY-SA 4.0"
TATOEBA_LICENSE = "CC BY 2.0 FR"
REVIEW_DATE_NOTE = "pendiente de revisión (T074)"

TONELESS = {marked: (base, tone) for base, marks in pg.TONE_MARKS.items() for tone, marked in enumerate(marks, start=1)}


# ---------- Léxico: niveles y lecturas del temario ----------

@dataclass
class Lexicon:
    levels: dict[str, int]
    readings: dict[str, str | None]  # None: la forma tiene varias lecturas (还 hái / huán)

    @classmethod
    def from_words(cls, words: list[HskWord], proper: dict[str, str] | None = None) -> "Lexicon":
        levels: dict[str, int] = {}
        readings: dict[str, str | None] = {}
        for word in words:
            reading = first_variant(word.pinyin)
            for form in re.split(r"[｜|/]", word.word):
                levels[form] = min(levels.get(form, UNKNOWN), word.level)
                if form in readings and readings[form] != reading:
                    readings[form] = None
                else:
                    readings.setdefault(form, reading)
        levels.setdefault("没", 1)  # 没 solo aparece dentro de 没有/没事/没关系, pero se usa suelto: 没去
        for name, reading in (proper or {}).items():
            levels[name] = 0
            readings[name] = reading
        return cls(levels, readings)

    def reading(self, form: str) -> str | None:
        return self.readings.get(form)

    def segment(self, text: str) -> list[tuple[str, int]]:
        """Corta en palabras del temario. Cada palabra cuesta 1 más un poco por nivel (y mucho si es
        desconocida): así 开会 queda entero, pero 好不好 no se corta como 好不 (nivel 6) + 好."""
        chars = "".join(CJK.findall(text))
        n = len(chars)
        best: list[tuple[float, int, list] | None] = [(0.0, 0, [])] + [None] * n
        for i in range(n):
            if best[i] is None:
                continue
            cost, top, seg = best[i]
            for j in range(i + 1, min(n, i + 6) + 1):
                word = chars[i:j]
                level = self.levels.get(word)
                if level is None and word == "儿" and i > 0:
                    level = 0  # erhua: va con la palabra anterior
                if level is None and j == i + 1:
                    level = UNKNOWN
                if level is None:
                    continue
                step = 100.0 if level == UNKNOWN else 1 + LEVEL_COST * max(level - 1, 0)
                cand = (cost + step, max(top, level), seg + [(word, level)])
                if best[j] is None or cand[:2] < best[j][:2]:
                    best[j] = cand
        return best[n][2] if n else []

    def level_of(self, text: str) -> int:
        return max((level for _, level in self.segment(text)), default=1) or 1


def first_variant(pinyin: str) -> str:
    return unicodedata.normalize("NFC", pinyin.split("/")[0].strip())


def traditional_only(entries: list[CedictEntry]) -> set[str]:
    """Caracteres que solo aparecen en la forma tradicional de CC-CEDICT."""
    simplified = {c for e in entries for c in e.simplified}
    return {c for e in entries for c in e.traditional if CJK.match(c)} - simplified


# ---------- Pinyin ----------

def align(parts: list[tuple[str, int]], official: str) -> list[tuple[int, int, int]] | None:
    """Encaja las sílabas del generador en el pinyin oficial: (inicio, fin, tono) de cada una, o None."""
    spans = []
    position = 0
    for base, _ in parts:
        while position < len(official) and official[position] in " '’-":
            position += 1
        start, tone, matched = position, 5, ""
        while position < len(official) and len(matched) < len(base):
            char = official[position].lower()
            plain, char_tone = TONELESS.get(char, (char, 5))
            if char_tone != 5:
                tone = char_tone
            matched += plain
            position += 1
        if matched != base:
            return None
        spans.append((start, position, tone))
    rest = official[position:].strip(" '’-")
    return spans if not rest else None


def fill(official: str, spans: list[tuple[int, int, int]], parts: list[tuple[str, int]]) -> str:
    """Escribe cada sílaba con su tono en el lugar que ocupa en el pinyin oficial."""
    out, cursor = [], 0
    for (start, end, _), (base, tone) in zip(spans, parts):
        out.append(official[cursor:start])
        syllable = pg.mark(base, tone)
        out.append(syllable[0].upper() + syllable[1:] if official[start].isupper() else syllable)
        cursor = end
    out.append(official[cursor:])
    return "".join(out)


def _syllables_with_official_tones(text: str, lexicon: Lexicon, words: list[str], overrides: dict) -> list[pg.Syllable]:
    clean = "".join(CJK.findall(text))
    syllables = pg.base_syllables(clean)
    pg.apply_overrides(clean, syllables, overrides["diccionario"])
    offset = 0
    for word in words:
        own = syllables[offset:offset + len(word)]
        official = lexicon.reading(word)
        if official:
            parts = pg.merge_erhua(word, [pg.Syllable(s.char, s.base, s.tone) for s in own])
            spans = align(parts, official)
            for head, (_, _, tone) in zip(_part_heads(word, own) if spans else [], spans or []):
                head.tone = tone
        offset += len(word)
    pg.apply_yi_bu(syllables)
    return syllables


def word_pinyin(word: str, lexicon: Lexicon, official: str | None = None, overrides: dict | None = None) -> tuple[str, str]:
    """(pinyin de diccionario, pinyin hablado) de una palabra del temario. Manda el pinyin oficial."""
    overrides = overrides if overrides is not None else pg.load_overrides()
    official = first_variant(official) if official else lexicon.reading(word)
    if not official:
        return pg.generate(word, overrides)
    syllables = pg.base_syllables(word)
    pg.apply_overrides(word, syllables, overrides["diccionario"])
    parts = pg.merge_erhua(word, syllables)
    spans = align(parts, official)
    if spans is None:
        raise PinyinMismatch(word, official, pg.render(parts))
    tones = iter(tone for _, _, tone in spans)
    spoken = [pg.Syllable(s.char, s.base, s.tone) for s in syllables]
    for head in _part_heads(word, spoken):
        head.tone = next(tones)
    pg.apply_overrides(word, spoken, overrides["habla"])
    pg.apply_third_tone(spoken)
    spoken_parts = pg.merge_erhua(word, spoken)
    return official, fill(official, spans, spoken_parts)


def _part_heads(word: str, syllables: list[pg.Syllable]) -> list[pg.Syllable]:
    """La sílaba que lleva el tono de cada parte: todas menos el 儿 que se pega a la anterior."""
    merged = pg.merge_erhua(word, [pg.Syllable(s.char, s.base, s.tone) for s in syllables])
    heads, index = [], 0
    for base, _ in merged:
        heads.append(syllables[index])
        glued = base.endswith("r") and not syllables[index].base.endswith("r")
        index += 2 if glued else 1
    return heads


class PinyinMismatch(ValueError):
    def __init__(self, word: str, official: str, generated: str):
        super().__init__(f"{word}: el temario dice {official!r} y el generador {generated!r}")
        self.word, self.official, self.generated = word, official, generated


def _tokens(text: str) -> list[tuple[str, str]]:
    """('cjk', 你好) / ('punct', ,) en orden. Los demás signos (comillas, paréntesis) se descartan."""
    out: list[tuple[str, str]] = []
    index = 0
    while index < len(text):
        two = text[index:index + 2]
        if two in PUNCTUATION:
            out.append(("punct", PUNCTUATION[two]))
            index += 2
            continue
        char = text[index]
        if CJK.match(char):
            if out and out[-1][0] == "cjk":
                out[-1] = ("cjk", out[-1][1] + char)
            else:
                out.append(("cjk", char))
        elif char in PUNCTUATION:
            out.append(("punct", PUNCTUATION[char]))
        index += 1
    return out


def _render_phrase(phrase: str, words: list[str], syllables: list[pg.Syllable], lexicon: Lexicon) -> list[str]:
    rendered, offset = [], 0
    for word in words:
        own = syllables[offset:offset + len(word)]
        parts = pg.merge_erhua(word, own)
        official = lexicon.reading(word) or ""
        spans = align(parts, official) if official else None
        if spans:
            text = fill(official, spans, parts)  # la forma del temario: nǐ hǎo, Zhōngguó
        else:
            text = ""
            for index, (base, tone) in enumerate(parts):
                syllable = pg.mark(base, tone)
                text += ("'" if index and syllable[0] in "aeoāáǎàēéěèōóǒò" else "") + syllable
        if word == "们" and rendered:
            rendered[-1] += text  # sufijo: xuéshengmen, no «xuésheng men»
        else:
            rendered.append(text)
        offset += len(word)
    return rendered


def _words_for_pinyin(phrase: str, lexicon: Lexicon) -> list[str]:
    words: list[str] = []
    for word, level in lexicon.segment(phrase):
        if word == "儿" and level == 0 and words:
            words[-1] += word
        else:
            words.append(word)
    return words


def sentence_pinyin(text: str, lexicon: Lexicon, sentence: bool = True, overrides: dict | None = None) -> tuple[str, str]:
    """Pinyin de una frase: por palabras, con su puntuación, y sin 3-3 a través de una pausa."""
    overrides = overrides if overrides is not None else pg.load_overrides()
    out_dictionary: list[str] = []
    out_spoken: list[str] = []
    for kind, value in _tokens(text):
        if kind == "punct":
            for out in (out_dictionary, out_spoken):
                if value == "-" or not out:
                    out.append(value)
                else:
                    out[-1] += value
            continue
        words = _words_for_pinyin(value, lexicon)
        dictionary = _syllables_with_official_tones(value, lexicon, words, overrides)
        spoken = [pg.Syllable(s.char, s.base, s.tone) for s in dictionary]
        pg.apply_overrides(value, spoken, overrides["habla"])
        pg.apply_third_tone(spoken)
        out_dictionary += _render_phrase(value, words, dictionary, lexicon)
        out_spoken += _render_phrase(value, words, spoken, lexicon)
    if sentence:
        out_dictionary, out_spoken = _capitalise(out_dictionary), _capitalise(out_spoken)
    return " ".join(out_dictionary), " ".join(out_spoken)


def _capitalise(tokens: list[str]) -> list[str]:
    out, upper = [], True
    for token in tokens:
        if upper and token[:1].isalpha():
            token = token[0].upper() + token[1:]
            upper = False
        out.append(token)
        if token[-1:] in SENTENCE_END:
            upper = True
    return out


# ---------- Ejemplos ----------

@dataclass(frozen=True)
class Pair:
    cmn_id: int
    spa_id: int
    cmn: str
    spa: str


def load_pairs() -> list[Pair]:
    cmn = parse_tatoeba_sentences(read_raw("cmn_sentences.tsv.bz2"))
    spa = parse_tatoeba_sentences(read_raw("spa_sentences.tsv.bz2"))
    links = parse_tatoeba_links(read_raw("cmn-spa_links.tsv.bz2"))
    return [Pair(c, s, cmn[c], spa[s]) for c, s in links if c in cmn and s in spa]


def proper_nouns(entries: list[CedictEntry], lexicon: Lexicon) -> set[str]:
    """Nombres propios de CC-CEDICT (pinyin con mayúscula) que no son palabras del temario ni nombres permitidos."""
    return {e.simplified for e in entries
            if len(e.simplified) >= 2 and e.pinyin_numbers[:1].isupper() and e.simplified not in lexicon.levels}


def usable_pairs(pairs: list[Pair], trad_only: set[str], proper: set[str]) -> list[Pair]:
    """Frases aptas para principiantes: simplificadas, sin letras ni cifras y sin nombres propios desconocidos."""
    def has_proper(text: str) -> bool:
        return any(text[i:i + size] in proper for size in (2, 3, 4) for i in range(len(text) - size + 1))

    return [p for p in pairs if not LATIN_OR_DIGIT.search(p.cmn) and not trad_only & set(p.cmn) and not has_proper(p.cmn)]


def pick_example(word: str, pairs: list[Pair], lexicon: Lexicon, trad_only: set[str], used: set[int]) -> Pair | None:
    """El mejor ejemplo para una palabra: simplificado, corto, fácil, sin nombres raros y, si se puede, sin repetir."""
    best, best_score = None, None
    for pair in pairs:
        if word not in pair.cmn or LATIN_OR_DIGIT.search(pair.cmn) or trad_only & set(pair.cmn):
            continue
        size = len(CJK.findall(pair.cmn))
        if not 3 <= size <= MAX_EXAMPLE_CHARS or len(pair.spa) > 80:
            continue
        segments = [s for phrase in _phrases(pair.cmn) for s in lexicon.segment(phrase)]
        if word not in _merged_words(segments):
            continue
        level = max((lvl for _, lvl in segments), default=1)
        unknown = sum(1 for _, lvl in segments if lvl == UNKNOWN)
        score = (level > EASY_LEVEL, unknown, pair.cmn_id in used, level, abs(size - 8), pair.cmn_id)
        if best_score is None or score < best_score:
            best, best_score = pair, score
    return best


def _phrases(text: str) -> list[str]:
    return [value for kind, value in _tokens(text) if kind == "cjk"]


def _merged_words(segments: list[tuple[str, int]]) -> list[str]:
    words: list[str] = []
    for word, level in segments:
        if word == "儿" and level == 0 and words:
            words.append(words[-1] + word)  # 哪 + 儿 también cuenta como 哪儿
        words.append(word)
    return words


def hard_words(text: str, lexicon: Lexicon) -> list[str]:
    return [f"{w} ({'?' if lvl == UNKNOWN else lvl})" for phrase in _phrases(text) for w, lvl in lexicon.segment(phrase)
            if lvl > EASY_LEVEL and w not in PROPER_NOUNS]


# ---------- Borradores ----------

@dataclass
class UnitDraft:
    place: str
    theme: str
    items: list[str]


def interleave(ids: list[str], colloquial) -> list[str]:
    """Reparte los ítems coloquiales a intervalos regulares, sin cambiar el orden de cada grupo."""
    marked = [i for i in ids if colloquial(i)]
    rest = [i for i in ids if not colloquial(i)]
    if not marked:
        return list(ids)
    slots = {int((k + 0.5) * len(ids) / len(marked)) for k in range(len(marked))}
    marked_iter, rest_iter = iter(marked), iter(rest)
    return [next(marked_iter) if position in slots else next(rest_iter) for position in range(len(ids))]


def parse_units(text: str) -> list[UnitDraft]:
    units = []
    for line in _lines(text):
        place, theme, items = line.split("|")
        ids = [f"w{int(t):03d}" if t.isdigit() else t for t in items.split() if t != "-"]
        units.append(UnitDraft(place, theme, ids))
    return units


def _lines(text: str) -> list[str]:
    return [line for line in text.splitlines() if line.strip() and not line.startswith("#")]


def parse_glossary(text: str) -> dict[int, dict]:
    glossary = {}
    for line in _lines(text):
        fields = line.split("|")
        number, es, literal, uso = int(fields[0]), fields[1], fields[2], fields[3]
        registro = fields[4] if len(fields) > 4 and fields[4] else "neutro"
        region = fields[5] if len(fields) > 5 and fields[5] else "general"
        glossary[number] = {"es": es, "literal": literal, "uso": uso, "registro": registro, "region": region}
        if len(fields) > 6 and fields[6]:
            glossary[number]["duda"] = fields[6]  # duda para el revisor nativo (no se muestra en la app)
    return glossary


def parse_own_examples(text: str) -> dict[int, tuple[str, str]]:
    return {int(n): (hanzi, es) for n, hanzi, es in (line.split("|") for line in _lines(text))}


FULL_WIDTH = {"?": "？", "!": "！", ",": "，", ".": "。"}
STATES = {"borrador-ia", "revisado-ia"}  # verificado-nativo nunca lo pone el pipeline (CLAUDE.md)


def normalize_chinese(text: str) -> str:
    """Puntuación china de ancho completo y sin espacios sueltos (algunas frases de Tatoeba traen ? o ,)."""
    text = re.sub(r"\s+(?=[?!,.？！，。])", "", text.strip())
    return "".join(FULL_WIDTH.get(c, c) for c in text)


def parse_tatoeba_fixes(text: str) -> dict[int, str]:
    """Traducciones de Tatoeba adaptadas en la revisión (drafts/tatoeba-ajustes.txt): id | español."""
    return {int(n): es for n, es in (line.split("|", 1) for line in _lines(text))}


def parse_state(text: str) -> str:
    state = text.strip()
    if state not in STATES:
        raise ValueError(f"estado no permitido para el pipeline: {state!r}")
    return state


def parse_rejected(text: str) -> set[int]:
    """Ids de frases de Tatoeba descartadas a mano (drafts/tatoeba-descartadas.txt)."""
    return {int(line.split("|")[0]) for line in _lines(text)}


CHUNK_FIELDS = ["id", "hanzi", "es", "literal", "funcion", "registro", "region", "vigencia", "uso", "libro"]


def parse_chunks(text: str, seed: dict[str, dict]) -> list[tuple[dict, tuple[str, str]]]:
    chunks = []
    for line in _lines(text):
        fields = line.split("|")
        if fields[1] == "=":
            item = {k: v for k, v in seed[fields[0]].items() if k not in ("nivel", "unidad", "fuente", "licencia", "ejemplos")}
            item["fuente"] = seed[fields[0]].get("fuente", "semilla del autor")
        else:
            item = dict(zip(CHUNK_FIELDS, fields[:10]))
            item["fuente"] = DRAFT_SOURCE
        item["tipo"] = "chunk"
        if fields[12]:
            item.update(json.loads(fields[12]))
        chunks.append((item, (fields[10], fields[11])))
    return chunks


def load_seed() -> dict[str, dict]:
    items = [json.loads(line) for line in SEED.read_text(encoding="utf-8").splitlines() if line.strip()]
    return {item["id"]: item for item in items}


# ---------- Construcción ----------

@dataclass
class Report:
    errors: list[str] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)
    stats: Counter = field(default_factory=Counter)


def make_example(hanzi: str, es: str, source: str, license_: str, lexicon: Lexicon) -> dict:
    pinyin, spoken = sentence_pinyin(hanzi, lexicon)
    return {"hanzi": hanzi, "pinyin": pinyin, "pinyin_habla": spoken, "es": es, "fuente": source, "licencia": license_}


def add_doubt(item: dict, text: str) -> None:
    item["duda"] = f"{item['duda']} {text}" if item.get("duda") else text


def build(words: list[HskWord], lexicon: Lexicon, glossary: dict[int, dict], chunks: list[tuple[dict, tuple[str, str]]],
          own_examples: dict[int, tuple[str, str]], units: list[UnitDraft], pairs: list[Pair], trad_only: set[str],
          overrides: dict | None = None, tatoeba_fixes: dict[int, str] | None = None,
          state: str = "borrador-ia") -> tuple[list[dict], list[dict], Report]:
    overrides = overrides if overrides is not None else pg.load_overrides()
    tatoeba_fixes = tatoeba_fixes or {}
    report = Report()
    by_id: dict[str, dict] = {}
    used: set[int] = set()

    for word in sorted((w for w in words if w.level == 1), key=lambda w: w.number):
        entry = glossary.get(word.number)
        item_id = f"w{word.number:03d}"
        if entry is None:
            report.errors.append(f"{item_id} {word.word}: falta en el glosario")
            continue
        try:
            pinyin, spoken = word_pinyin(word.word, lexicon, word.pinyin, overrides)
        except PinyinMismatch as error:
            report.errors.append(f"{item_id} {error}")
            continue
        item = {"id": item_id, "tipo": "palabra", "hanzi": word.word, "pinyin": pinyin, "pinyin_habla": spoken,
                "es": entry["es"], "literal": entry["literal"], "nivel": 1, "registro": entry["registro"],
                "region": entry["region"], "vigencia": "estable", "uso": entry["uso"], "libro": "",
                "estado": state, "fuente": WORD_SOURCE, "licencia": DRAFT_LICENSE}
        if entry.get("duda"):
            item["duda"] = entry["duda"]
        # un ejemplo propio manda: cubre las palabras sin frase en Tatoeba y las que tenían una frase mala
        pair = None if word.number in own_examples else pick_example(word.word, pairs, lexicon, trad_only, used)
        if word.number in own_examples:
            example = make_example(*own_examples[word.number], DRAFT_SOURCE, DRAFT_LICENSE, lexicon)
            report.stats["ejemplos propios"] += 1
        elif pair:
            used.add(pair.cmn_id)
            source = f"Tatoeba #{pair.cmn_id} (es #{pair.spa_id})"
            spanish = pair.spa
            if pair.cmn_id in tatoeba_fixes:  # traducción adaptada en la revisión (CC BY lo permite con atribución)
                spanish, source = tatoeba_fixes[pair.cmn_id], f"{source}, traducción adaptada"
                report.stats["traducciones de Tatoeba adaptadas"] += 1
            example = make_example(normalize_chinese(pair.cmn), spanish, source, TATOEBA_LICENSE, lexicon)
            report.stats["ejemplos de Tatoeba"] += 1
        else:
            report.errors.append(f"{item_id} {word.word}: sin ejemplo")
            continue
        item["ejemplos"] = [example]
        by_id[item_id] = item

    for item, (example_hanzi, example_es) in chunks:
        level = lexicon.level_of(item["hanzi"])
        if level > 1 and not item.get("nivel_excepcion"):
            report.errors.append(f"{item['id']} {item['hanzi']}: es de nivel {level} y no tiene nivel_excepcion")
            continue
        if level > 1:
            report.stats["chunks con excepción de nivel"] += 1
        item["nivel"] = 1
        if "pinyin" not in item:
            item["pinyin"], item["pinyin_habla"] = sentence_pinyin(item["hanzi"], lexicon, sentence=False, overrides=overrides)
        item.setdefault("libro", "")
        item["estado"] = state
        item["licencia"] = DRAFT_LICENSE
        item["ejemplos"] = [make_example(example_hanzi, example_es, DRAFT_SOURCE, DRAFT_LICENSE, lexicon)]
        report.stats["ejemplos propios"] += 1
        by_id[item["id"]] = item

    for item in by_id.values():
        hard = [w for w in hard_words(item["ejemplos"][0]["hanzi"], lexicon) if w.split(" ")[0] not in item["hanzi"]]
        if hard:
            add_doubt(item, f"El ejemplo usa palabras por encima del nivel {EASY_LEVEL}: {', '.join(hard)}.")
            report.stats["ejemplos con palabras difíciles"] += 1
        if item["registro"] == "internet" and not item.get("revisado_en"):
            report.errors.append(f"{item['id']}: jerga de internet sin revisado_en")

    items, out_units = [], []
    for order, unit in enumerate(units, start=1):
        unit_id = f"hsk1-u{order:02d}"
        unit.items = interleave(unit.items, lambda i: i in by_id and by_id[i]["registro"] in ("coloquial", "internet"))
        for item_id in unit.items:
            if item_id not in by_id:
                report.errors.append(f"{unit_id}: el ítem {item_id} no existe")
                continue
            by_id[item_id]["unidad"] = unit_id
            items.append(by_id[item_id])
        out_units.append({"id": unit_id, "nivel": 1, "orden": order, "items": unit.items,
                          "sello_ciudad": "beijing", "sello_lugar": unit.place})
    placed = {i["id"] for i in items}
    for item_id in by_id.keys() - placed:
        report.errors.append(f"{item_id}: no está en ninguna unidad")

    colloquial = sum(1 for i in items if i["registro"] in ("coloquial", "internet"))
    report.stats["ítems"] = len(items)
    report.stats["palabras"] = sum(1 for i in items if i["tipo"] == "palabra")
    report.stats["chunks"] = sum(1 for i in items if i["tipo"] == "chunk")
    report.stats["coloquiales (coloquial + internet)"] = colloquial
    report.stats["unidades"] = len(out_units)
    report.notes.append(f"Ítems coloquiales: {100 * colloquial / max(len(items), 1):.1f} % por número de ítems")
    return items, out_units, report


def attach_audio(items: list[dict], voices: list[dict], durations: dict[str, dict[str, int]]) -> list[str]:
    """Pone en cada ítem y ejemplo su audio con la duración en cada voz (RF-11.2).

    Sin el audio de la voz por defecto no se pone nada: la app siempre puede volver a ella.
    Devuelve los audios que faltan, como «voz: clave»."""
    default = next(v["id"] for v in voices if v["por_defecto"])
    missing = []
    for item in items:
        targets = [(item["id"], item)] + [(f"{item['id']}-e{n}", ex) for n, ex in enumerate(item["ejemplos"], start=1)]
        for key, target in targets:
            found = {v["id"]: durations[v["id"]][key] for v in voices if key in durations.get(v["id"], {})}
            missing += [f"{v['id']}: {key}" for v in voices if v["id"] not in found]
            if default in found:
                target["audio"] = {"archivo": f"audio/{key}.opus", "duracion_ms": found, "sintetica": True}
    return missing


def pack_version(items: list[dict], units: list[dict]) -> str:
    """Versión del paquete: cambia solo si cambia el contenido (va en los respaldos)."""
    import hashlib

    data = json.dumps([items, units], ensure_ascii=False, sort_keys=True).encode("utf-8")
    return "hsk1-" + hashlib.sha256(data).hexdigest()[:10]


def load_durations(audio_dir: pathlib.Path, voices: list[dict]) -> dict[str, dict[str, int]]:
    out = {}
    for voice in voices:
        path = audio_dir / voice["id"] / "duraciones.json"
        if path.is_file():
            out[voice["id"]] = json.loads(path.read_text(encoding="utf-8"))
    return out


def licenses_md(items: list[dict], voices: list[dict] = ()) -> str:
    rows = Counter()
    for item in items:
        rows[(item["fuente"], item["licencia"])] += 1
        for example in item["ejemplos"]:
            source = "Tatoeba" if example["fuente"].startswith("Tatoeba") else example["fuente"]
            rows[(f"{source} (ejemplos)", example["licencia"])] += 1
    lines = ["# Licencias del paquete HSK 1", "", "Generado por `tools/content-pipeline/build_hsk1.py`. No se edita a mano.", "",
             "| Fuente | Licencia | Usos |", "|---|---|---|"]
    lines += [f"| {source} | {license_} | {count} |" for (source, license_), count in sorted(rows.items())]
    lines += ["", "## Atribuciones", "",
              "- **Temario HSK 2025**: lista de palabras, pinyin y niveles de ofou/hsk (licencia MIT), "
              "a partir del 《HSK考试大纲》 (2025).",
              "- **Tatoeba** (https://tatoeba.org): frases de ejemplo en chino y su traducción al español, "
              "CC BY 2.0 FR. El número de cada frase va en el campo `fuente` del ejemplo. Si dice «traducción "
              "adaptada», el español se cambió en la revisión (por ejemplo, a español de Latinoamérica); el chino "
              "solo se normaliza a puntuación de ancho completo.",
              "- **CC-CEDICT** (MDBG, CC BY-SA 4.0): solo se usa para descartar caracteres tradicionales; "
              "no se copia ningún texto suyo.",
              "- **Borrador IA**: traducciones, notas de uso, chunks y ejemplos propios, CC BY-SA 4.0. "
              f"Estado de los ítems: `{items[0]['estado'] if items else 'borrador-ia'}` (ver REVISION.md).",
              ""]
    if voices:
        lines += ["## Voces", "",
                  "El audio es voz sintética, generada una vez con TTS locales y libres "
                  "(`tools/content-pipeline/tts/`). Los tonos siguen el `pinyin_habla` de cada ítem. "
                  "Cada voz está en `audio/<voz>/`.", ""]
        lines += [f"- **{v['nombre']}**{' (por defecto)' if v['por_defecto'] else ''}: "
                  f"{v['motor']} (`{v['voz_motor']}`), {v['licencia']}." for v in voices]
        lines += [""]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    words = parse_hsk_vocab(read_raw("hsk_vocab.csv"))
    lexicon = Lexicon.from_words(words, PROPER_NOUNS)
    cedict = parse_cedict(read_raw("cedict.txt.gz"))
    trad_only = traditional_only(cedict)
    rejected = parse_rejected((DRAFTS / "tatoeba-descartadas.txt").read_text(encoding="utf-8"))
    pairs = [p for p in usable_pairs(load_pairs(), trad_only, proper_nouns(cedict, lexicon)) if p.cmn_id not in rejected]
    seed = load_seed()
    items, units, report = build(
        words, lexicon,
        parse_glossary((DRAFTS / "hsk1-palabras.txt").read_text(encoding="utf-8")),
        parse_chunks((DRAFTS / "hsk1-chunks.txt").read_text(encoding="utf-8"), seed),
        parse_own_examples((DRAFTS / "hsk1-ejemplos-propios.txt").read_text(encoding="utf-8")),
        parse_units((DRAFTS / "hsk1-unidades.txt").read_text(encoding="utf-8")),
        pairs, trad_only,
        tatoeba_fixes=parse_tatoeba_fixes((DRAFTS / "tatoeba-ajustes.txt").read_text(encoding="utf-8")),
        state=parse_state((DRAFTS / "hsk1-estado.txt").read_text(encoding="utf-8")),
    )
    for error in report.errors:
        print(f"ERROR {error}")
    for key, value in report.stats.items():
        print(f"{key}: {value}")
    for note in report.notes:
        print(note)
    if report.errors:
        return 1
    OUT.mkdir(parents=True, exist_ok=True)
    voices = json.loads(VOICES_FILE.read_text(encoding="utf-8"))
    missing = attach_audio(items, voices, load_durations(OUT / "audio", voices))
    if missing:
        print(f"audios que faltan: {len(missing)} (por ejemplo, {missing[0]})")
    (OUT / "items.json").write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (OUT / "units.json").write_text(json.dumps(units, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (OUT / "meta.json").write_text(json.dumps({"version": pack_version(items, units)}) + "\n", encoding="utf-8")
    (OUT / "voces.json").write_text(json.dumps(voices, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (OUT / "LICENSES.md").write_text(licenses_md(items, voices), encoding="utf-8")
    print(f"escrito en {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
