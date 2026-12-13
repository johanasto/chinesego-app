"""Fuentes de datos del contenido (T022, ADR 0007).

Descarga cada fuente a data/raw/ (fuera de git) y anota URL, tamaño y SHA-256 en
sources.lock.json (dentro de git), para saber exactamente de qué versión salió el contenido.

Uso:
    python sources.py download     # descarga todo y actualiza sources.lock.json
    python sources.py verify       # comprueba que lo descargado coincide con el lock
    python sources.py summary      # cuenta palabras por nivel y entradas
"""
from __future__ import annotations

import bz2
import csv
import datetime as dt
import gzip
import hashlib
import io
import json
import pathlib
import re
import sys
import urllib.request
from dataclasses import dataclass

HERE = pathlib.Path(__file__).resolve().parent
RAW = HERE / "data" / "raw"
LOCK = HERE / "sources.lock.json"


@dataclass(frozen=True)
class Source:
    key: str
    url: str
    file: str
    license: str
    attribution: str


SOURCES = [
    Source("hsk-vocab", "https://raw.githubusercontent.com/ofou/hsk/main/%E8%AF%8D%E6%B1%87.csv", "hsk_vocab.csv",
           "MIT", "ofou/hsk (temario HSK 2025, 《HSK考试大纲》)"),
    Source("hsk-syllabus", "https://raw.githubusercontent.com/ofou/hsk/main/%E5%A4%A7%E7%BA%B2.csv", "hsk_syllabus.csv",
           "MIT", "ofou/hsk"),
    Source("cedict", "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz", "cedict.txt.gz",
           "CC BY-SA 4.0", "CC-CEDICT, MDBG"),
    Source("tatoeba-cmn", "https://downloads.tatoeba.org/exports/per_language/cmn/cmn_sentences.tsv.bz2",
           "cmn_sentences.tsv.bz2", "CC BY 2.0 FR", "Tatoeba"),
    Source("tatoeba-spa", "https://downloads.tatoeba.org/exports/per_language/spa/spa_sentences.tsv.bz2",
           "spa_sentences.tsv.bz2", "CC BY 2.0 FR", "Tatoeba"),
    Source("tatoeba-cmn-spa", "https://downloads.tatoeba.org/exports/per_language/cmn/cmn-spa_links.tsv.bz2",
           "cmn-spa_links.tsv.bz2", "CC BY 2.0 FR", "Tatoeba"),
]

LEVELS = {"一级": 1, "二级": 2, "三级": 3, "四级": 4, "五级": 5, "六级": 6, "七-九级": 7}


# ---------- Lectura (funciones puras, probadas sin red) ----------

@dataclass(frozen=True)
class HskWord:
    number: int
    level: int
    word: str
    pinyin: str
    pos: str
    homograph: int | None = None  # 点1, 点2: misma escritura, sentidos distintos
    extra_levels: tuple[int, ...] = ()  # 一级（四级）: otro uso aparece en el nivel 4


LEVEL_LABEL = re.compile(r"[（(]([^）)]+)[）)]")
HOMOGRAPH = re.compile(r"^(.*?)(\d+)$")
BOM = "\ufeff"


def parse_level_label(label: str) -> tuple[int, tuple[int, ...]]:
    """'一级（二级）（四级）' → (1, (2, 4)). El primer nivel es el de la palabra."""
    label = label.strip()
    main = LEVEL_LABEL.split(label)[0].strip()
    extras = [part for part in LEVEL_LABEL.findall(label)]
    if main not in LEVELS or any(extra not in LEVELS for extra in extras):
        raise ValueError(f"nivel desconocido: {label!r}")
    return LEVELS[main], tuple(LEVELS[extra] for extra in extras)


def parse_hsk_vocab(text: str) -> list[HskWord]:
    """Lee 词汇.csv: No., 级别, 词语, 拼音, 词性."""
    rows = csv.DictReader(io.StringIO(text.lstrip(BOM)))
    words = []
    for row in rows:
        level, extras = parse_level_label(row["级别"])
        raw_word = row["词语"].strip()
        match = HOMOGRAPH.match(raw_word)
        word, homograph = (match.group(1), int(match.group(2))) if match else (raw_word, None)
        words.append(HskWord(int(row["No."]), level, word, row["拼音"].strip(), row["词性"].strip(), homograph, extras))
    return words


def cumulative_counts(words: list[HskWord]) -> dict[int, int]:
    counts: dict[int, int] = {}
    total = 0
    for level in sorted({w.level for w in words}):
        total += sum(1 for w in words if w.level == level)
        counts[level] = total
    return counts


@dataclass(frozen=True)
class CedictEntry:
    traditional: str
    simplified: str
    pinyin_numbers: str
    senses: tuple[str, ...]


CEDICT_LINE = re.compile(r"^(\S+) (\S+) \[([^\]]*)\] /(.*)/\s*$")


def parse_cedict(text: str) -> list[CedictEntry]:
    entries = []
    for line in text.splitlines():
        if not line or line.startswith("#"):
            continue
        match = CEDICT_LINE.match(line)
        if match:
            trad, simp, pinyin, senses = match.groups()
            entries.append(CedictEntry(trad, simp, pinyin, tuple(s for s in senses.split("/") if s)))
    return entries


def parse_tatoeba_sentences(text: str) -> dict[int, str]:
    """id \\t lang \\t texto."""
    sentences = {}
    for line in text.splitlines():
        parts = line.split("\t")
        if len(parts) >= 3 and parts[0].isdigit():
            sentences[int(parts[0])] = parts[2]
    return sentences


def parse_tatoeba_links(text: str) -> list[tuple[int, int]]:
    return [(int(a), int(b)) for a, b, *_ in (line.split("\t") for line in text.splitlines() if "\t" in line)]


# ---------- Descarga y verificación ----------

def sha256(path: pathlib.Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def download() -> dict:
    RAW.mkdir(parents=True, exist_ok=True)
    lock = {"descargado": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "fuentes": {}}
    for source in SOURCES:
        target = RAW / source.file
        request = urllib.request.Request(source.url, headers={"User-Agent": "content-pipeline/0.1"})
        with urllib.request.urlopen(request, timeout=120) as response, target.open("wb") as out:
            while chunk := response.read(1 << 20):
                out.write(chunk)
        lock["fuentes"][source.key] = {
            "url": source.url, "archivo": source.file, "bytes": target.stat().st_size,
            "sha256": sha256(target), "licencia": source.license, "atribucion": source.attribution,
        }
        print(f"{source.key}: {target.stat().st_size:,} bytes")
    LOCK.write_text(json.dumps(lock, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return lock


def verify() -> bool:
    lock = json.loads(LOCK.read_text(encoding="utf-8"))
    ok = True
    for key, entry in lock["fuentes"].items():
        path = RAW / entry["archivo"]
        if not path.is_file() or sha256(path) != entry["sha256"]:
            print(f"{key}: NO coincide con el lock")
            ok = False
    print("verificación:", "OK" if ok else "FALLA")
    return ok


def read_raw(file: str) -> str:
    path = RAW / file
    data = path.read_bytes()
    if file.endswith(".gz"):
        data = gzip.decompress(data)
    elif file.endswith(".bz2"):
        data = bz2.decompress(data)
    return data.decode("utf-8")


def summary() -> None:
    words = parse_hsk_vocab(read_raw("hsk_vocab.csv"))
    print("palabras HSK acumuladas por nivel:", cumulative_counts(words))
    print("entradas CC-CEDICT:", len(parse_cedict(read_raw("cedict.txt.gz"))))
    links = parse_tatoeba_links(read_raw("cmn-spa_links.tsv.bz2"))
    print("pares Tatoeba cmn–spa (directos):", len(links))


def main(argv: list[str]) -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    command = argv[0] if argv else "summary"
    if command == "download":
        download()
        summary()
        return 0
    if command == "verify":
        return 0 if verify() else 1
    summary()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
