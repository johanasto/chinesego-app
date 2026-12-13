"""Pruebas de los lectores de fuentes (sin red)."""
import pytest

import sources

VOCAB = "﻿No.,级别,词语,拼音,词性\n1,一级,爱,ài,动\n2,一级,爸爸,bàba,名\n3,二级,帮助,bāngzhù,动\n"


def test_parse_hsk_vocab_and_cumulative_counts():
    words = sources.parse_hsk_vocab(VOCAB)
    assert [w.word for w in words] == ["爱", "爸爸", "帮助"]
    assert words[1].pinyin == "bàba" and words[1].level == 1
    assert sources.cumulative_counts(words) == {1: 2, 2: 3}


@pytest.mark.parametrize(
    "label, expected",
    [("一级", (1, ())), ("一级（四级）", (1, (4,))), ("一级（二级）（四级）", (1, (2, 4))), ("四级（七-九级）", (4, (7,)))],
)
def test_level_labels(label, expected):
    assert sources.parse_level_label(label) == expected


def test_homographs_keep_their_number_apart():
    words = sources.parse_hsk_vocab("No.,级别,词语,拼音,词性\n33,一级（三级）,点1,diǎn,量\n")
    assert words[0].word == "点" and words[0].homograph == 1 and words[0].extra_levels == (3,)


def test_unknown_level_is_an_error():
    with pytest.raises(ValueError):
        sources.parse_hsk_vocab("No.,级别,词语,拼音,词性\n1,十级,爱,ài,动\n")


def test_parse_cedict_skips_comments_and_reads_senses():
    text = "# CC-CEDICT\n你好 你好 [ni3 hao3] /hello/hi/\n沒事 没事 [mei2 shi4] /it's nothing/never mind/\n"
    entries = sources.parse_cedict(text)
    assert len(entries) == 2
    assert entries[1].simplified == "没事"
    assert entries[1].pinyin_numbers == "mei2 shi4"
    assert entries[0].senses == ("hello", "hi")


def test_parse_tatoeba():
    sentences = sources.parse_tatoeba_sentences("10\tcmn\t你好。\n11\tcmn\t谢谢！\nbasura\n")
    assert sentences == {10: "你好。", 11: "谢谢！"}
    assert sources.parse_tatoeba_links("10\t500\n11\t501\n") == [(10, 500), (11, 501)]


@pytest.mark.skipif(not (sources.RAW / "hsk_vocab.csv").is_file(), reason="sin datos descargados")
def test_downloaded_vocab_matches_official_syllabus_counts():
    """Las palabras acumuladas por nivel coinciden con la tabla oficial 大纲.csv."""
    import csv
    import io

    words = sources.parse_hsk_vocab(sources.read_raw("hsk_vocab.csv"))
    table = csv.DictReader(io.StringIO(sources.read_raw("hsk_syllabus.csv").lstrip(sources.BOM)))
    official = {sources.LEVELS[row["级别"]]: int(row["词汇累计"]) for row in table}
    assert sources.cumulative_counts(words) == official
    assert official[1] == 300 and official[4] == 2000
