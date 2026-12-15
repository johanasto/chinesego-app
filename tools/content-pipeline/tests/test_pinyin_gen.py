"""Pruebas del generador de pinyin (T023).

Los casos esperados siguen las reglas de cambio de tono de los manuales estándar
(3-3, 一, 不, neutro, erhua). Es la muestra automática; la muestra de 50 ítems revisada
por una persona sigue pendiente (no hay revisor nativo en la v0.1).
"""
import pytest

import pinyin_gen as pg

# (texto, pinyin de diccionario, pinyin hablado)
GOLDEN = [
    # 3-3
    ("你好", "nǐ hǎo", "ní hǎo"),
    ("老虎", "lǎo hǔ", "láo hǔ"),
    ("我很好", "wǒ hěn hǎo", "wó hén hǎo"),
    ("展览馆", "zhǎn lǎn guǎn", "zhán lán guǎn"),
    ("可以", "kě yǐ", "ké yǐ"),
    # 一
    ("一个", "yí gè", "yí gè"),
    ("一起", "yì qǐ", "yì qǐ"),
    ("一天", "yì tiān", "yì tiān"),
    ("一样", "yí yàng", "yí yàng"),
    ("第一", "dì yī", "dì yī"),
    ("十一", "shí yī", "shí yī"),
    ("一月", "yī yuè", "yī yuè"),
    ("一", "yī", "yī"),
    ("一百", "yì bǎi", "yì bǎi"),
    ("一千", "yì qiān", "yì qiān"),
    ("一万", "yí wàn", "yí wàn"),
    ("二零一一年", "èr líng yī yī nián", "èr líng yī yī nián"),
    ("一年", "yì nián", "yì nián"),
    ("一年级", "yī nián jí", "yī nián jí"),
    # 不
    ("不是", "bú shì", "bú shì"),
    ("不好", "bù hǎo", "bù hǎo"),
    ("不客气", "bú kè qì", "bú kè qì"),
    ("对不起", "duì bu qǐ", "duì bu qǐ"),
    # neutro
    ("谢谢", "xiè xie", "xiè xie"),
    ("妈妈", "mā ma", "mā ma"),
    ("东西", "dōng xi", "dōng xi"),
    ("好的", "hǎo de", "hǎo de"),
    ("姐姐", "jiě jie", "jiě jie"),
    ("喜欢", "xǐ huan", "xǐ huan"),
    # erhua
    ("没事儿", "méi shìr", "méi shìr"),
    ("一点儿", "yì diǎnr", "yì diǎnr"),
    ("一会儿", "yí huìr", "yí huìr"),
    ("女儿", "nǚ ér", "nǚ ér"),
    ("儿子", "ér zi", "ér zi"),
    # lecturas habladas
    ("那个", "nà ge", "nèi ge"),
    ("这个", "zhè ge", "zhèi ge"),
    # ü y marca en "ou"
    ("女", "nǚ", "nǚ"),
    ("绿", "lǜ", "lǜ"),
    ("有", "yǒu", "yǒu"),
    ("走", "zǒu", "zǒu"),
]


@pytest.mark.parametrize("text, dictionary, spoken", GOLDEN, ids=[g[0] for g in GOLDEN])
def test_golden_sample(text, dictionary, spoken):
    assert pg.generate(text) == (dictionary, spoken)


@pytest.mark.parametrize(
    "base, tone, expected",
    [("hao", 3, "hǎo"), ("xie", 4, "xiè"), ("gui", 4, "guì"), ("liu", 2, "liú"), ("lüe", 4, "lüè"), ("ma", 5, "ma"), ("ng", 2, "ng")],
)
def test_tone_mark_placement(base, tone, expected):
    assert pg.mark(base, tone) == expected


def test_overrides_must_have_one_reading_per_character():
    with pytest.raises(ValueError):
        pg.generate("谢谢", {"diccionario": {"谢谢": "xie4"}, "habla": {}})


def test_overrides_file_is_consistent():
    overrides = pg.load_overrides()
    for table in overrides.values():
        for phrase, readings in table.items():
            assert len(phrase) == len(readings.split()), phrase


def test_punctuation_and_latin_are_ignored():
    assert pg.generate("你好！") == ("nǐ hǎo", "ní hǎo")


def test_generator_agrees_with_seed():
    """La semilla y el generador deben coincidir (ignorando espacios y mayúsculas)."""
    import json

    seed = pg.HERE.parents[1] / "content" / "seed" / "chunks-semilla.jsonl"
    norm = lambda s: s.replace(" ", "").replace("'", "").lower()  # noqa: E731
    mismatches = []
    for line in seed.read_text(encoding="utf-8").splitlines():
        item = json.loads(line)
        if not pg.CJK.search(item["hanzi"]):
            continue
        dictionary, spoken = pg.generate(item["hanzi"])
        if norm(dictionary) != norm(item["pinyin"]) or norm(spoken) != norm(item["pinyin_habla"]):
            mismatches.append((item["id"], item["hanzi"], dictionary, spoken))
    assert mismatches == []
