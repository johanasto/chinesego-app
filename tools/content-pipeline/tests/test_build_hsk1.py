"""Pruebas del constructor del paquete HSK 1 (T073): funciones puras con un léxico pequeño."""
import pytest

import build_hsk1 as b
from sources import HskWord

WORDS = [
    HskWord(1, 1, "你", "nǐ", "代"), HskWord(2, 1, "好", "hǎo", "形"), HskWord(3, 1, "你好", "nǐ hǎo", ""),
    HskWord(4, 1, "不客气", "bú kèqi", ""), HskWord(5, 1, "谢谢", "xièxie", "动"), HskWord(6, 1, "请", "qǐng", "动"),
    HskWord(7, 1, "坐", "zuò", "动"), HskWord(8, 1, "不", "bù", "副"), HskWord(9, 1, "去", "qù", "动"),
    HskWord(10, 1, "我", "wǒ", "代"), HskWord(11, 2, "走", "zǒu", "动"), HskWord(12, 1, "吧", "ba", "助"),
    HskWord(13, 1, "谁", "shéi/shuí", "代"), HskWord(14, 1, "哪儿", "nǎr", "代"), HskWord(15, 1, "中国", "Zhōngguó", "名"),
    HskWord(16, 1, "还", "hái", "副"), HskWord(17, 2, "还", "huán", "动"), HskWord(18, 1, "很", "hěn", "副"),
    HskWord(19, 1, "是", "shì", "动"), HskWord(20, 1, "人", "rén", "名"), HskWord(21, 1, "会", "huì", "动"),
    HskWord(22, 2, "开会", "kāihuì", "动"), HskWord(23, 1, "他", "tā", "代"), HskWord(24, 6, "好不", "hǎobù", "副"),
    HskWord(25, 1, "们", "men", "后缀"),
]
LEX = b.Lexicon.from_words(WORDS, proper={"北京": "Běijīng"})


# --- Nivel de una expresión: el de su palabra más difícil ---
@pytest.mark.parametrize(
    "text, level",
    [("你好", 1), ("你好！", 1), ("我走吧", 2), ("我去北京", 1), ("我去汤姆", b.UNKNOWN), ("开会", 2), ("", 1)],
)
def test_level_of(text, level):
    assert LEX.level_of(text) == level


def test_segmentation_prefers_easy_words_and_keeps_words_whole():
    assert [w for w, _ in LEX.segment("你好")] == ["你好"]
    assert [w for w, _ in LEX.segment("我去开会")] == ["我", "去", "开会"]
    assert "会" not in [w for w, _ in LEX.segment("我去开会")]  # 会 de 开会 no cuenta como «saber»


def test_segmentation_does_not_glue_a_rare_word():
    assert [w for w, _ in LEX.segment("好不好")] == ["好", "不", "好"]


def test_erhua_counts_with_the_previous_word():
    assert [w for w, _ in LEX.segment("你去哪儿")] == ["你", "去", "哪儿"]
    assert LEX.level_of("好儿") == 1


def test_ambiguous_readings_are_not_used_for_pinyin():
    assert LEX.reading("还") is None  # hái (1) y huán (2)
    assert LEX.reading("不客气") == "bú kèqi"
    assert LEX.reading("谁") == "shéi"  # primera variante


# --- Pinyin de una palabra: el del temario manda ---
@pytest.mark.parametrize(
    "word, dictionary, spoken",
    [
        ("你好", "nǐ hǎo", "ní hǎo"),
        ("不客气", "bú kèqi", "bú kèqi"),
        ("谢谢", "xièxie", "xièxie"),
        ("谁", "shéi", "shéi"),
        ("哪儿", "nǎr", "nǎr"),
        ("中国", "Zhōngguó", "Zhōngguó"),
    ],
)
def test_word_pinyin(word, dictionary, spoken):
    assert b.word_pinyin(word, LEX) == (dictionary, spoken)


# --- Pinyin de una frase: por palabras, con puntuación y sin 3-3 a través de una pausa ---
def test_sentence_pinyin_groups_words_and_keeps_punctuation():
    dictionary, spoken = b.sentence_pinyin("你好，请坐。", LEX)
    assert dictionary == "Nǐ hǎo, qǐng zuò."
    assert spoken == "Ní hǎo, qǐng zuò."  # 好 no cambia ante 请: hay una coma


def test_sentence_pinyin_applies_bu_across_words_and_dialogue_dash():
    dictionary, spoken = b.sentence_pinyin("谢谢！——不客气。", LEX)
    assert dictionary == "Xièxie! - Bú kèqi."
    assert spoken == dictionary
    assert b.sentence_pinyin("我不去。", LEX)[0] == "Wǒ bú qù."


def test_sentence_pinyin_capitalises_proper_nouns():
    assert b.sentence_pinyin("我去北京。", LEX)[0] == "Wǒ qù Běijīng."


def test_sentence_pinyin_matches_the_validator():
    import validate

    report = validate.Report()
    for text in ["你好，请坐。", "谢谢！——不客气。", "你去哪儿？", "我很好，你呢？"]:
        dictionary, spoken = b.sentence_pinyin(text, LEX)
        validate.check_pinyin_matches_hanzi(text, text, dictionary, report)
        validate.check_pinyin_matches_hanzi(text, text, spoken, report)
    assert report.ok, report.errors


# --- Elegir ejemplo de Tatoeba ---
PAIRS = [
    b.Pair(10, 110, "我是中國人。", "Soy chino."),  # tradicional: descartado
    b.Pair(11, 111, "我是中国人。", "Soy chino."),
    b.Pair(12, 112, "我去北京。", "Voy a Pekín."),
    b.Pair(13, 113, "汤姆是中国人。", "Tom es chino."),  # nombre desconocido: peor nota
    b.Pair(14, 114, "我很好。", "Estoy bien."),
    b.Pair(15, 115, "我去开会。", "Voy a una reunión."),
    b.Pair(16, 116, "他是中国人。", "Él es chino."),
]
TRAD_ONLY = {"國"}


def test_pick_example_prefers_simplified_easy_and_unused():
    # 13 lleva un nombre que no está en el temario (汤姆): solo gana si no queda otra
    assert b.pick_example("中国", PAIRS, LEX, TRAD_ONLY, used=set()).cmn_id == 11
    assert b.pick_example("中国", PAIRS, LEX, TRAD_ONLY, used={11}).cmn_id == 16


def test_pick_example_needs_the_word_as_a_word():
    assert b.pick_example("会", PAIRS, LEX, TRAD_ONLY, used=set()) is None


def test_pick_example_rejects_long_or_latin_sentences():
    pairs = [b.Pair(1, 2, "我" * 15, "x"), b.Pair(3, 4, "我是Tom。", "Soy Tom.")]
    assert b.pick_example("我", pairs, LEX, set(), used=set()) is None


def test_traditional_only_chars():
    entries = [b.CedictEntry("國", "国", "guo2", ("país",)), b.CedictEntry("人", "人", "ren2", ("persona",))]
    assert b.traditional_only(entries) == {"國"}


# --- Unidades ---
def test_parse_units_reads_words_and_chunks():
    text = "# comentario\n胡同|Saludos|1 2 c001\n"
    assert b.parse_units(text) == [b.UnitDraft("胡同", "Saludos", ["w001", "w002", "c001"])]


def test_men_is_written_together_with_its_word():
    assert b.sentence_pinyin("人们", LEX)[0] == "Rénmen"


# --- Nombres propios: fuera de los ejemplos, salvo los permitidos ---
CEDICT = [
    b.CedictEntry("日本", "日本", "Ri4 ben3", ("Japan",)),
    b.CedictEntry("中國", "中国", "Zhong1 guo2", ("China",)),
    b.CedictEntry("北京", "北京", "Bei3 jing1", ("Beijing",)),
    b.CedictEntry("湯姆", "汤姆", "Tang1 mu3", ("Tom",)),
    b.CedictEntry("人", "人", "ren2", ("person",)),
]


def test_proper_nouns_exclude_syllabus_words_and_allowed_names():
    assert b.proper_nouns(CEDICT, LEX) == {"日本", "汤姆"}


def test_usable_pairs_drop_traditional_latin_and_unknown_names():
    pairs = [b.Pair(1, 1, "我去日本。", "x"), b.Pair(2, 2, "我去北京。", "x"), b.Pair(3, 3, "我是中國人。", "x"),
             b.Pair(4, 4, "我是Tom。", "x"), b.Pair(5, 5, "我是中国人。", "x")]
    assert [p.cmn_id for p in b.usable_pairs(pairs, {"國"}, {"日本", "汤姆"})] == [2, 5]


def test_parse_rejected():
    assert b.parse_rejected("# id | palabra | motivo\n4147188|超市|frase incompleta\n") == {4147188}


# --- Dentro de cada unidad, lo coloquial va repartido (RF-03.1: la proporción se nota cada día) ---
def test_interleave_spreads_colloquial_items_and_keeps_order():
    ids = ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "c1", "c2"]
    out = b.interleave(ids, lambda i: i.startswith("c"))
    assert sorted(out) == sorted(ids)
    assert [i for i in out if i.startswith("w")] == ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8"]
    assert out.index("c1") < 5 <= out.index("c2")  # uno en cada mitad
    assert out.index("c1") < out.index("c2")


def test_interleave_without_colloquial_items_changes_nothing():
    assert b.interleave(["a", "b"], lambda i: False) == ["a", "b"]


# --- Revisión T074 ---
@pytest.mark.parametrize("raw, clean", [("你好吗?", "你好吗？"), ("我能问几个问题吗 ?", "我能问几个问题吗？"),
                                         ("我没有钱,也没有朋友。", "我没有钱，也没有朋友。"), ("太多了!", "太多了！"),
                                         ("我想学汉语.", "我想学汉语。")])
def test_chinese_punctuation_is_full_width(raw, clean):
    assert b.normalize_chinese(raw) == clean


def test_parse_tatoeba_fixes():
    text = "# id | español\n382996|¿Qué calle es esta?\n"
    assert b.parse_tatoeba_fixes(text) == {382996: "¿Qué calle es esta?"}


def test_parse_state_only_accepts_review_states():
    assert b.parse_state("revisado-ia\n") == "revisado-ia"
    with pytest.raises(ValueError):
        b.parse_state("verificado-nativo")


def test_glossary_reads_optional_doubt():
    glossary = b.parse_glossary("1|amar|amor|uso\n2|ocho|ocho|uso|coloquial|norte|¿Seguro?\n")
    assert "duda" not in glossary[1]
    assert glossary[2] == {"es": "ocho", "literal": "ocho", "uso": "uso", "registro": "coloquial", "region": "norte",
                           "duda": "¿Seguro?"}


# --- Audio en varias voces (T076, RF-11.2) -----------------------------------------------
VOICES = [
    {"id": "kokoro-zf001", "nombre": "Mujer 1", "genero": "mujer", "motor": "Kokoro-82M v1.1-zh",
     "voz_motor": "zf_001", "licencia": "Apache-2.0", "por_defecto": True},
    {"id": "melo-zh", "nombre": "Mujer 2", "genero": "mujer", "motor": "MeloTTS-Chinese",
     "voz_motor": "ZH", "licencia": "MIT", "por_defecto": False},
]


def test_attach_audio_adds_each_voice_duration():
    items = [{"id": "w1", "ejemplos": [{"hanzi": "a"}, {"hanzi": "b"}]}]
    durations = {"kokoro-zf001": {"w1": 900, "w1-e1": 2000, "w1-e2": 1500}, "melo-zh": {"w1": 800, "w1-e1": 2100}}
    missing = b.attach_audio(items, VOICES, durations)
    assert items[0]["audio"] == {"archivo": "audio/w1.opus", "duracion_ms": {"kokoro-zf001": 900, "melo-zh": 800}, "sintetica": True}
    assert items[0]["ejemplos"][0]["audio"]["duracion_ms"] == {"kokoro-zf001": 2000, "melo-zh": 2100}
    assert items[0]["ejemplos"][1]["audio"] == {"archivo": "audio/w1-e2.opus", "duracion_ms": {"kokoro-zf001": 1500}, "sintetica": True}
    assert missing == ["melo-zh: w1-e2"]


def test_attach_audio_leaves_items_without_default_voice_audio_unchanged():
    items = [{"id": "w1", "ejemplos": [{"hanzi": "a"}]}]
    missing = b.attach_audio(items, VOICES, {"melo-zh": {"w1": 800, "w1-e1": 900}})
    assert "audio" not in items[0] and "audio" not in items[0]["ejemplos"][0]
    assert missing == ["kokoro-zf001: w1", "kokoro-zf001: w1-e1"]


def test_licenses_list_the_voices():
    item = {"fuente": "borrador IA", "licencia": "CC BY-SA 4.0", "estado": "revisado-ia", "ejemplos": []}
    text = b.licenses_md([item], VOICES)
    assert "Mujer 1" in text and "Kokoro-82M v1.1-zh (`zf_001`), Apache-2.0" in text
    assert "MeloTTS-Chinese (`ZH`), MIT" in text
    assert "voz sintética" in text


def test_pack_version_depends_only_on_the_content():
    a = b.pack_version([{"id": "w1"}], [{"id": "u1"}])
    assert a == b.pack_version([{"id": "w1"}], [{"id": "u1"}])
    assert a != b.pack_version([{"id": "w2"}], [{"id": "u1"}])
    assert a.startswith("hsk1-") and len(a) == len("hsk1-") + 10
