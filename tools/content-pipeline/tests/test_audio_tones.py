"""Tonos para la síntesis de voz (T076): lo que se oye debe coincidir con `pinyin_habla`."""

import pytest

from audio_tones import (
    SYLLABLES,
    ToneMismatch,
    hanzi_plan,
    kokoro_with_tones,
    melo_take,
    melo_with_tones,
    plan_entries,
    tones_of,
)


@pytest.mark.parametrize(
    ("pinyin", "expected"),
    [
        ("xièxie", [4, 5]),
        ("nǎr", [3]),
        ("yíxia", [2, 5]),
        ("Wéi? Nǐ zài nǎr?", [2, 3, 4, 3]),
        ("bú kèqi", [2, 4, 5]),
        ("shí èr", [2, 4]),
        ("èr", [4]),
        ("Běijīng", [3, 1]),
        ("piányi", [2, 5]),
        ("xiān", [1]),
        ("Xī'ān", [1, 1]),
        ("nǚ'ér", [3, 2]),
        ("lǜ", [4]),
        ("Duìbuqǐ, wǒ chídào le.", [4, 5, 3, 3, 2, 4, 5]),
        ("Bài bài, míngtiān jiàn! - Hǎo.", [4, 4, 2, 1, 4, 3]),
        ("yìdiǎnr", [4, 3]),
        ("Zhèige", [4, 5]),
    ],
)
def test_tones_of(pinyin, expected):
    assert tones_of(pinyin) == expected


def test_tones_of_rejects_unknown_syllable():
    with pytest.raises(ValueError):
        tones_of("qxz")


def test_syllable_set_is_plausible():
    assert {"zhuang", "lüe", "er", "ma", "a", "o", "e"} <= SYLLABLES
    assert "r" not in SYLLABLES
    assert 380 < len(SYLLABLES) < 430


def test_plan_entries_cover_items_and_examples():
    items = [
        {
            "id": "w218",
            "hanzi": "喂",
            "pinyin_habla": "wéi",
            "ejemplos": [{"hanzi": "喂？你在哪儿？", "pinyin_habla": "Wéi? Nǐ zài nǎr?"}],
        }
    ]
    assert plan_entries(items) == [
        {"key": "w218", "text": "喂", "tones": [2], "syllables": ["wei"]},
        {"key": "w218-e1", "text": "喂？你在哪儿？", "tones": [2, 3, 4, 3], "syllables": ["wei", "ni", "zai", "nar"]},
    ]


# --- Kokoro: fonemas tipo zhuyin con un dígito de tono por sílaba ------------------------


def test_kokoro_tones_replace_digits_in_order():
    assert kokoro_with_tones("为4? ㄋㄧ3/ㄗㄞ4/ㄋㄚR3?", [2, 3, 4, 3]) == "为2? ㄋㄧ3/ㄗㄞ4/ㄋㄚR3?"
    assert kokoro_with_tones("ㄓ十1", [1]) == "ㄓ十1"


def test_kokoro_tones_refuse_a_different_syllable_count():
    with pytest.raises(ToneMismatch):
        kokoro_with_tones("ㄋㄧ3ㄏㄠ3", [2])


# --- MeloTTS: pares inicial + final con el mismo tono; erhua como sílaba «EE er» aparte ----


def test_melo_tones_replace_each_pair():
    phones = ["_", "w", "ei", "?", "n", "i", "z", "ai", "n", "a", "EE", "er", "?", "_"]
    tones = [0, 4, 4, 0, 3, 3, 4, 4, 3, 3, 2, 2, 0, 0]
    syllables = ["wei", "ni", "zai", "nar"]
    assert melo_with_tones(phones, tones, [2, 3, 4, 3], syllables) == [0, 2, 2, 0, 3, 3, 4, 4, 3, 3, 3, 3, 0, 0]


def test_melo_keeps_syllabic_er():
    phones = ["_", "n", "v", "EE", "er", "_"]
    tones = [0, 3, 3, 2, 2, 0]
    assert melo_with_tones(phones, tones, [3, 2], ["nü", "er"]) == [0, 3, 3, 2, 2, 0]


def test_melo_refuses_a_different_syllable_count():
    with pytest.raises(ToneMismatch):
        melo_with_tones(["_", "n", "i", "h", "ao", "_"], [0, 3, 3, 3, 3, 0], [2], ["ni"])


def test_melo_take_uses_only_the_syllables_of_this_sentence():
    # «谢谢你！——不客气。»: MeloTTS lo parte en dos frases.
    plan, syllables = [4, 5, 3, 2, 4, 5], ["xie", "xie", "ni", "bu", "ke", "qi"]
    first, used = melo_take(["_", "x", "ie", "x", "ie", "n", "i", "!", "_"], [0, 4, 4, 5, 5, 3, 3, 0, 0], plan, syllables)
    assert (first, used) == ([0, 4, 4, 5, 5, 3, 3, 0, 0], 3)
    second, used2 = melo_take(["_", "b", "u", "k", "e", "q", "i", ".", "_"], [0, 4, 4, 4, 4, 5, 5, 0, 0], plan[3:], syllables[3:])
    assert (second, used2) == ([0, 2, 2, 4, 4, 5, 5, 0, 0], 3)


def test_melo_take_refuses_more_syllables_than_the_plan():
    with pytest.raises(ToneMismatch):
        melo_take(["_", "n", "i", "h", "ao", "_"], [0, 3, 3, 3, 3, 0], [2], ["ni"])


# --- Kokoro v1.0 (zm_yunxi, zm_yunjian): cada hanzi toma su sílaba del plan ---


def test_hanzi_plan_one_syllable_per_hanzi_ignoring_punctuation():
    assert hanzi_plan("你好！", ["ni", "hao"], [2, 3]) == [("ni", 2), ("hao", 3)]


def test_hanzi_plan_erhua_absorbs_er_hanzi():
    assert hanzi_plan("哪儿？", ["nar"], [3]) == [("nar", 3), None]
    assert hanzi_plan("一点儿", ["yi", "dianr"], [4, 3]) == [("yi", 4), ("dianr", 3), None]


def test_hanzi_plan_er_as_its_own_syllable():
    assert hanzi_plan("女儿", ["nü", "er"], [3, 2]) == [("nü", 3), ("er", 2)]


@pytest.mark.parametrize(("text", "syllables"), [("你好", ["ni"]), ("你", ["ni", "hao"])])
def test_hanzi_plan_mismatch(text, syllables):
    with pytest.raises(ToneMismatch):
        hanzi_plan(text, syllables, [3] * len(syllables))
