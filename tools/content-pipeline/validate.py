"""Validador del contenido (T021, principio VI). Si algo no cumple, termina con error.

Uso:
    python validate.py                     # valida la semilla (etapa "semilla")
    python validate.py --pack content/packs/hsk1   # valida un paquete completo
    python validate.py --pack content/packs/hsk1 --sin-audio   # borrador antes de sintetizar (T073–T075)

Tres etapas:
- semilla: ítems incompletos a propósito (sin audio, fuente ni licencia; README del esquema).
- borrador sin audio: un paquete completo salvo el audio, que llega en T076. Todas las demás reglas valen.
- paquete: ítems completos + unidades + archivos de audio presentes.
"""
from __future__ import annotations

import argparse
import copy
import json
import pathlib
import re
import sys
import unicodedata
from dataclasses import dataclass, field

from jsonschema import Draft202012Validator

ROOT = pathlib.Path(__file__).resolve().parents[2]
SCHEMA_DIR = ROOT / "content" / "schema"
SEED = ROOT / "content" / "seed" / "chunks-semilla.jsonl"

SEED_REQUIRED = [
    "id", "hanzi", "pinyin", "pinyin_habla", "es", "literal", "nivel", "registro",
    "region", "vigencia", "funcion", "uso", "libro", "estado",
]
FORBIDDEN_STATES_V01 = {"verificado-nativo"}  # Nunca lo marcamos nosotros (CLAUDE.md).
CJK = re.compile(r"[㐀-鿿]")
TONE_MARKS = set("āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ")
PINYIN_CHARS = re.compile(r"^[a-zA-Züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ'’\s,.!?·…-]+$")


@dataclass
class Report:
    errors: list[str] = field(default_factory=list)

    def add(self, where: str, message: str) -> None:
        self.errors.append(f"{where}: {message}")

    @property
    def ok(self) -> bool:
        return not self.errors


def load_schema(name: str) -> dict:
    return json.loads((SCHEMA_DIR / f"{name}.schema.json").read_text(encoding="utf-8"))


def seed_schema() -> dict:
    schema = copy.deepcopy(load_schema("item"))
    schema["required"] = SEED_REQUIRED
    schema["allOf"] = [rule for rule in schema["allOf"] if "funcion" not in json.dumps(rule)]
    return schema


VOWEL_GROUP = re.compile(r"[aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+", re.IGNORECASE)
# 儿 silábico: «er» al inicio de una palabra o tras apóstrofo, sin vocal detrás (ér, érzi, nǚ’ér); el erhua va pegado (shìr).
SYLLABIC_ER = re.compile(r"(?:^|[\s'’-])[eēéěè]r(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])", re.IGNORECASE)
NASAL_ONLY = re.compile(r"^(?:ng|hm|hng|m|n)$", re.IGNORECASE)


def count_syllables(pinyin: str) -> int:
    """Cuenta sílabas aunque el pinyin vaya por palabras (nàge = 2): una por grupo de vocales."""
    total = 0
    for token in re.split(r"[\s'’,.!?·…-]+", pinyin):
        if not token:
            continue
        groups = len(VOWEL_GROUP.findall(token))
        total += groups if groups else (1 if NASAL_ONLY.match(token) else 0)
    return total


def check_pinyin_matches_hanzi(where: str, hanzi: str, pinyin: str, report: Report) -> None:
    """Cada carácter chino tiene su sílaba, salvo el 儿 del erhua, que va pegado (shìr)."""
    chars = CJK.findall(hanzi)
    if not chars:
        return  # p. ej. 666: sin caracteres chinos
    pinyin = unicodedata.normalize("NFC", pinyin)
    if not PINYIN_CHARS.match(pinyin):
        report.add(where, f"pinyin con caracteres no válidos: {pinyin!r}")
        return
    erhua = hanzi.count("儿") - len(SYLLABIC_ER.findall(pinyin))
    expected = len(chars) - max(erhua, 0)
    found = count_syllables(pinyin)
    if found != expected:
        report.add(where, f"{len(chars)} caracteres esperan {expected} sílabas, pero hay {found} en {pinyin!r}")


def semantic_checks(items: list[dict], report: Report) -> None:
    seen: set[str] = set()
    for item in items:
        where = item.get("id", "?")
        if where in seen:
            report.add(where, "id repetido")
        seen.add(where)
        if item.get("estado") in FORBIDDEN_STATES_V01:
            report.add(where, "estado 'verificado-nativo' prohibido: solo lo asigna un revisor nativo")
        if item.get("registro") == "internet" and not item.get("revisado_en"):
            report.add(where, "la jerga de internet necesita 'revisado_en' (AAAA-MM)")
        for key in ("pinyin", "pinyin_habla"):
            if key in item and "hanzi" in item:
                check_pinyin_matches_hanzi(f"{where}.{key}", item["hanzi"], item[key], report)
        neutral_particle = len(CJK.findall(item.get("hanzi", ""))) == 1  # 吗 ma, 们 men: solo tono neutro
        if "pinyin" in item and CJK.search(item.get("hanzi", "")) and not neutral_particle \
                and not (TONE_MARKS & set(item["pinyin"])):
            report.add(where, "el pinyin no tiene ninguna marca de tono")


def without_audio_schema() -> dict:
    """El esquema del ítem sin exigir audio, ni en el ítem ni en sus ejemplos."""
    schema = copy.deepcopy(load_schema("item"))
    schema["required"] = [key for key in schema["required"] if key != "audio"]
    example = schema["$defs"]["ejemplo"]
    example["required"] = [key for key in example["required"] if key != "audio"]
    return schema


def validate_items(items: list[dict], schema: dict, report: Report) -> None:
    validator = Draft202012Validator(schema)
    for item in items:
        for error in sorted(validator.iter_errors(item), key=lambda e: list(e.path)):
            path = ".".join(str(p) for p in error.path) or "(ítem)"
            report.add(f"{item.get('id', '?')}.{path}", error.message)
    semantic_checks(items, report)


def validate_seed(path: pathlib.Path = SEED) -> Report:
    report = Report()
    items: list[dict] = []
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if not line.strip():
            continue
        try:
            items.append(json.loads(line))
        except json.JSONDecodeError as error:
            report.add(f"línea {number}", f"JSON no válido: {error.msg}")
    validate_items(items, seed_schema(), report)
    return report


def validate_units(units: list[dict], items: list[dict], report: Report) -> None:
    validator = Draft202012Validator(load_schema("unit"))
    ids = {item["id"] for item in items if "id" in item}
    placed: dict[str, str] = {}
    for unit in units:
        where = unit.get("id", "?")
        for error in validator.iter_errors(unit):
            report.add(where, error.message)
        for item_id in unit.get("items", []):
            if item_id not in ids:
                report.add(where, f"el ítem {item_id} no existe")
            if item_id in placed:
                report.add(where, f"el ítem {item_id} ya está en {placed[item_id]}")
            placed[item_id] = where
    for item in items:
        if item.get("id") not in placed:
            report.add(item.get("id", "?"), "no pertenece a ninguna unidad")
        elif item.get("unidad") != placed[item["id"]]:
            report.add(item["id"], f"dice unidad {item.get('unidad')} pero está en {placed[item['id']]}")


def load_voices(pack_dir: pathlib.Path, report: Report) -> tuple[set[str], str | None]:
    """Voces del paquete (RF-11.2): ids y la voz por defecto."""
    path = pack_dir / "voces.json"
    if not path.is_file():
        report.add(pack_dir.name, "falta voces.json (RF-11.2)")
        return set(), None
    voices = json.loads(path.read_text(encoding="utf-8"))
    for error in Draft202012Validator(load_schema("voices")).iter_errors(voices):
        report.add("voces.json", error.message)
    if not isinstance(voices, list):
        return set(), None
    defaults = [v.get("id") for v in voices if isinstance(v, dict) and v.get("por_defecto") is True]
    if len(defaults) != 1:
        report.add("voces.json", f"debe haber una sola voz por defecto (hay {len(defaults)})")
    return {v.get("id") for v in voices if isinstance(v, dict)}, defaults[0] if len(defaults) == 1 else None


def validate_audio(pack_dir: pathlib.Path, items: list[dict], report: Report) -> None:
    """Cada audio existe en cada voz que declara, y siempre en la voz por defecto."""
    known, default = load_voices(pack_dir, report)
    for item in items:
        audios = [item.get("audio")] + [e.get("audio") for e in item.get("ejemplos", [])]
        for audio in filter(None, audios):
            name = audio.get("archivo", "").removeprefix("audio/")
            voices = audio.get("duracion_ms", {}) if isinstance(audio.get("duracion_ms"), dict) else {}
            if default and voices and default not in voices:
                report.add(item.get("id", "?"), f"{audio['archivo']} no tiene la voz por defecto ({default})")
            for voice in voices:
                if known and voice not in known:
                    report.add(item.get("id", "?"), f"voz desconocida {voice} en {audio['archivo']}")
                if not (pack_dir / "audio" / voice / name).is_file():
                    report.add(item.get("id", "?"), f"falta el audio audio/{voice}/{name}")


def validate_pack(pack_dir: pathlib.Path, audio: bool = True) -> Report:
    """audio=False es la etapa "borrador sin audio": no exige el audio ni busca sus archivos."""
    report = Report()
    items = json.loads((pack_dir / "items.json").read_text(encoding="utf-8"))
    units = json.loads((pack_dir / "units.json").read_text(encoding="utf-8"))
    validate_items(items, load_schema("item") if audio else without_audio_schema(), report)
    validate_units(units, items, report)
    if audio:
        validate_audio(pack_dir, items, report)
    if not (pack_dir / "LICENSES.md").is_file():
        report.add(pack_dir.name, "falta LICENSES.md (principio XII)")
    return report


def main(argv: list[str] | None = None) -> int:
    sys.stdout.reconfigure(encoding="utf-8")  # la consola de Windows no es UTF-8 por defecto
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pack", type=pathlib.Path, help="carpeta de un paquete completo")
    parser.add_argument("--sin-audio", action="store_true", help="etapa de borrador: el audio aún no existe")
    args = parser.parse_args(argv)
    report = validate_pack(args.pack, audio=not args.sin_audio) if args.pack else validate_seed()
    for error in report.errors:
        print(f"ERROR {error}")
    target = args.pack or SEED.name
    print(f"{target}: {'OK' if report.ok else f'{len(report.errors)} errores'}")
    return 0 if report.ok else 1


if __name__ == "__main__":
    sys.exit(main())
