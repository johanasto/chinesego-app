"""Tonos para la síntesis de voz (T076, RF-11.2).

Lo que se oye debe coincidir con lo que se lee: los motores de voz (Kokoro y MeloTTS)
calculan su propia pronunciación y a veces se equivocan (只 «zhǐ», 喂 «wèi»…). Aquí se
leen los tonos de nuestro `pinyin_habla` y se ponen en lugar de los del motor. Solo se
cambian tonos: si el número de sílabas no coincide, se avisa y no se adivina.

Solo usa la biblioteca estándar: lo importan también los entornos de Python de cada motor.
"""

from __future__ import annotations

import re
import unicodedata

# Sílabas válidas del pinyin (sacadas de pypinyin; sin las interjecciones m, n, ng, hm, hng).
SYLLABLES = frozenset(
    (
    "a ai an ang ao ba bai ban bang bao bei ben beng bi bian biang biao bie bin bing bo bong "
    "bu ca cai can cang cao ce cei cen ceng cha chai chan chang chao che chen cheng chi chong "
    "chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo da dai "
    "dan dang dao de dei den deng di dia dian diao die din ding diu dong dou du duan dui dun "
    "duo e ei en eng er fa fan fang fei fen feng fiao fo fou fu ga gai gan gang gao ge gei "
    "gen geng gong gou gu gua guai guan guang gui gun guo ha hai han hang hao he hei hen heng "
    "hong hou hu hua huai huan huang hui hun huo ji jia jian jiang jiao jie jin jing jiong "
    "jiu ju juan jue jun ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang "
    "kui kun kuo la lai lan lang lao le lei len leng li lia lian liang liao lie lin ling liu "
    "lo long lou lu luan lun luo lü lüe ma mai man mang mao me mei men meng mi mian miao mie "
    "min ming miu mo mou mu na nai nan nang nao ne nei nen neng ni nia nian niang niao nie "
    "nin ning niu nong nou nu nuan nun nuo nü nüe o ou pa pai pan pang pao pei pen peng pi "
    "pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing qiong qiu qu quan "
    "que qun ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo sa sai san sang sao "
    "se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan "
    "shuang shui shun shuo si song sou su suan sui sun suo ta tai tan tang tao te tei teng ti "
    "tian tiao tie ting tong tou tu tuan tui tun tuo wa wai wan wang wei wen weng wo wong wu "
    "xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ya yan yang yao ye yi yin "
    "ying yo yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zha zhai zhan zhang "
    "zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi "
    "zong zou zu zuan zui zun zuo "    ).split()
)

MARKS = {"̄": 1, "́": 2, "̌": 3, "̀": 4}
VOWEL_START = set("aeo")  # una sílaba que empieza así, dentro de una palabra, lleva apóstrofo
WORD = re.compile(r"[a-zǜ-̌]+")


class ToneMismatch(ValueError):
    """El motor partió el texto en otro número de sílabas que nuestro pinyin."""


def _letters(run: str) -> tuple[str, dict[int, int]]:
    """Letras sin tilde de tono y, por posición, el tono marcado."""
    base, tones = "", {}
    for ch in unicodedata.normalize("NFD", run):
        if ch in MARKS:
            tones[len(base) - 1] = MARKS[ch]
        elif ch == "̈":
            base = base[:-1] + "ü"
        else:
            base += ch
    return base, tones


def _split(base: str, marks: dict[int, int]) -> list[tuple[str, int]]:
    """Parte una palabra en sílabas (el menor número posible) y da el tono de cada una."""
    n = len(base)
    best: list[list[tuple[str, int]] | None] = [None] * (n + 1)
    best[0] = []
    for start in range(n):
        if best[start] is None:
            continue
        if start > 0 and base[start] in VOWEL_START:
            continue
        for end in range(start + 1, min(n, start + 7) + 1):
            piece = base[start:end]
            erhua = (
                piece.endswith("r")
                and piece != "er"
                and piece[:-1] in SYLLABLES
                and (end == n or base[end] not in "aeiouü")
            )
            if piece not in SYLLABLES and not erhua:
                continue
            inside = [marks[i] for i in range(start, end) if i in marks]
            if len(inside) > 1:
                continue
            candidate = best[start] + [(piece, inside[0] if inside else 5)]
            if best[end] is None or len(candidate) < len(best[end]):
                best[end] = candidate
    if best[n] is None:
        raise ValueError(f"pinyin no reconocido: {base!r}")
    return best[n]


def syllables_of(pinyin: str) -> list[tuple[str, int]]:
    """Sílabas (con «r» final si hay erhua) y tono (5 = neutro) de un pinyin con tildes."""
    out: list[tuple[str, int]] = []
    for run in WORD.findall(unicodedata.normalize("NFD", pinyin.lower())):
        out.extend(_split(*_letters(run)))
    return out


def tones_of(pinyin: str) -> list[int]:
    return [tone for _, tone in syllables_of(pinyin)]


def plan_entries(items: list[dict]) -> list[dict]:
    """Un texto por ítem y por ejemplo, con la clave de su archivo de audio."""
    entries = []
    for item in items:
        texts = [(item["id"], item["hanzi"], item["pinyin_habla"])]
        texts += [
            (f"{item['id']}-e{n}", ex["hanzi"], ex["pinyin_habla"])
            for n, ex in enumerate(item["ejemplos"], start=1)
        ]
        for key, text, pinyin in texts:
            syl = syllables_of(pinyin)
            entries.append({"key": key, "text": text, "tones": [t for _, t in syl], "syllables": [s for s, _ in syl]})
    return entries


def kokoro_with_tones(phonemes: str, tones: list[int]) -> str:
    """Kokoro (misaki zh) escribe un dígito de tono al final de cada sílaba."""
    digits = re.findall(r"[1-5]", phonemes)
    if len(digits) != len(tones):
        raise ToneMismatch(f"{len(digits)} sílabas en {phonemes!r}, {len(tones)} en el pinyin")
    it = iter(tones)
    return re.sub(r"[1-5]", lambda _: str(next(it)), phonemes)


def hanzi_plan(text: str, syllables: list[str], tones: list[int]) -> list[tuple[str, int] | None]:
    """Kokoro v1.0 lee hanzi por hanzi: a cada uno le toca su sílaba del plan. El 儿 de un
    erhua («nǎr» = 哪儿) no tiene sílaba propia: le toca None."""
    chars = [c for c in text if "\u4e00" <= c <= "\u9fff"]
    out: list[tuple[str, int] | None] = []
    k = i = 0
    while i < len(chars):
        if k >= len(syllables):
            raise ToneMismatch(f"{len(chars)} hanzi en {text!r}, {len(syllables)} sílabas en el pinyin")
        syllable = syllables[k]
        out.append((syllable, tones[k]))
        i += 1
        k += 1
        if syllable.endswith("r") and syllable != "er" and i < len(chars) and chars[i] == "儿":
            out.append(None)
            i += 1
    if k != len(syllables):
        raise ToneMismatch(f"{len(chars)} hanzi en {text!r}, {len(syllables)} sílabas en el pinyin")
    return out


def melo_take(phones: list[str], tones: list[int], plan: list[int], syllables: list[str]) -> tuple[list[int], int]:
    """MeloTTS da cada sílaba como un par (inicial, final) con el mismo tono; la puntuación
    lleva tono 0. El erhua sale como un par «EE er» aparte, que toma el tono de su sílaba.
    MeloTTS parte el texto en frases: se usan las sílabas del plan que caben en esta y se
    dice cuántas se usaron."""
    pairs = [i for i, tone in enumerate(tones) if tone > 0][::2]
    out = list(tones)
    k = used = 0
    while k < len(pairs):
        if used >= len(plan):
            raise ToneMismatch(f"sobran sílabas en {phones!r}")
        syllable, tone = syllables[used], plan[used]
        i = pairs[k]
        out[i] = out[i + 1] = tone
        k += 1
        used += 1
        if syllable.endswith("r") and syllable != "er" and k < len(pairs) and phones[pairs[k] : pairs[k] + 2] == ["EE", "er"]:
            j = pairs[k]
            out[j] = out[j + 1] = tone
            k += 1
    return out, used


def melo_with_tones(phones: list[str], tones: list[int], plan: list[int], syllables: list[str]) -> list[int]:
    """Como `melo_take`, pero el texto entero debe usar todo el plan."""
    out, used = melo_take(phones, tones, plan, syllables)
    if used != len(plan):
        raise ToneMismatch(f"{used} sílabas en {phones!r}, {len(plan)} en el pinyin")
    return out


def main(argv: list[str] | None = None) -> int:
    """Escribe el plan de síntesis: python audio_tones.py items.json plan.json"""
    import json
    import sys

    args = sys.argv[1:] if argv is None else argv
    items = json.loads(open(args[0], encoding="utf-8").read())
    plan = plan_entries(items)
    with open(args[1], "w", encoding="utf-8") as fh:
        json.dump(plan, fh, ensure_ascii=False, indent=0)
    print(f"{len(plan)} textos en el plan")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
