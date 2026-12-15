"""Pruebas del validador (T021): partición de equivalencia, valores límite y reglas de negocio."""
import copy
import json
import pathlib

import pytest

import validate


VOICES = [
    {"id": "mujer-1", "nombre": "Mujer 1", "genero": "mujer", "motor": "Kokoro-82M v1.1-zh", "voz_motor": "zf_001",
     "licencia": "Apache-2.0", "por_defecto": True},
    {"id": "hombre-1", "nombre": "Hombre 1", "genero": "hombre", "motor": "Kokoro-82M v1.1-zh", "voz_motor": "zm_010",
     "licencia": "Apache-2.0", "por_defecto": False},
]


def audio(name: str) -> dict:
    return {"archivo": f"audio/{name}.opus", "duracion_ms": {"mujer-1": 800, "hombre-1": 900}, "sintetica": True}


def make_item(n: int, unit: str = "hsk1-u01", **overrides) -> dict:
    item = {
        "id": f"w{n:04d}", "tipo": "palabra", "hanzi": "你好", "pinyin": "nǐ hǎo", "pinyin_habla": "ní hǎo",
        "es": "Hola", "literal": "tú bien", "nivel": 1, "registro": "estandar", "region": "general",
        "vigencia": "estable", "uso": "Saludo general.", "libro": "", "estado": "revisado-ia",
        "fuente": "HSK2025+CEDICT+autor", "licencia": "CC BY-SA 4.0", "unidad": unit, "audio": audio(f"w{n:04d}"),
        "ejemplos": [{"hanzi": "你好！", "pinyin": "nǐ hǎo!", "pinyin_habla": "ní hǎo!", "es": "¡Hola!",
                      "fuente": "Tatoeba #1", "licencia": "CC BY 2.0 FR", "audio": audio(f"w{n:04d}-e1")}],
    }
    item.update(overrides)
    return item


def write_pack(tmp_path: pathlib.Path, items: list[dict], units: list[dict], licenses: bool = True,
               voices: list[dict] | None = VOICES) -> pathlib.Path:
    for item in items:
        for a in [item.get("audio")] + [e.get("audio") for e in item.get("ejemplos", [])]:
            durations = (a or {}).get("duracion_ms", {})
            for voice in durations if isinstance(durations, dict) else []:
                path = tmp_path / "audio" / voice / a["archivo"].removeprefix("audio/")
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(b"x")
    if voices is not None:
        (tmp_path / "voces.json").write_text(json.dumps(voices, ensure_ascii=False), encoding="utf-8")
    (tmp_path / "items.json").write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
    (tmp_path / "units.json").write_text(json.dumps(units, ensure_ascii=False), encoding="utf-8")
    if licenses:
        (tmp_path / "LICENSES.md").write_text("licencias", encoding="utf-8")
    return tmp_path


def make_unit(item_ids: list[str], uid: str = "hsk1-u01") -> dict:
    return {"id": uid, "nivel": 1, "orden": 1, "items": item_ids, "sello_ciudad": "beijing", "sello_lugar": "胡同"}


def pack_with(tmp_path, count: int) -> validate.Report:
    items = [make_item(i) for i in range(1, count + 1)]
    return validate.validate_pack(write_pack(tmp_path, items, [make_unit([i["id"] for i in items])]))


# --- Valores límite: unidades de 8–12 ítems (RF-14) ---
@pytest.mark.parametrize("count, ok", [(7, False), (8, True), (12, True), (13, False)])
def test_unit_size_boundaries(tmp_path, count, ok):
    report = pack_with(tmp_path, count)
    assert report.ok is ok, report.errors


def test_seed_in_repository_is_valid():
    assert validate.validate_seed().ok


# --- Partición de equivalencia sobre los ítems ---
@pytest.mark.parametrize(
    "change, fragment",
    [
        ({"estado": "verificado-nativo"}, "verificado-nativo"),
        ({"registro": "internet"}, "revisado_en"),
        ({"registro": "jerga"}, "is not one of"),
        ({"nivel": 5}, "is greater than the maximum"),
        ({"es": "x" * 81}, "is too long"),
        ({"pinyin": "ni hao"}, "marca de tono"),
        ({"pinyin_habla": "ní"}, "sílabas"),
        ({"ejemplos": []}, "should be non-empty"),
        ({"licencia": ""}, "should be non-empty"),
        ({"extra": 1}, "Additional properties"),
    ],
)
def test_invalid_items_are_rejected(tmp_path, change, fragment):
    items = [make_item(i) for i in range(1, 9)]
    items[0].update(change)
    report = validate.validate_pack(write_pack(tmp_path, items, [make_unit([i["id"] for i in items])]))
    assert any(fragment in e for e in report.errors), report.errors


def test_chunk_requires_function(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    items[0] = make_item(1, tipo="chunk", id="c001")
    report = validate.validate_pack(write_pack(tmp_path, items, [make_unit([i["id"] for i in items])]))
    assert any("funcion" in e for e in report.errors)


def test_internet_slang_with_review_date_is_valid(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    items[0].update(registro="internet", revisado_en="2026-12")
    report = validate.validate_pack(write_pack(tmp_path, items, [make_unit([i["id"] for i in items])]))
    assert report.ok, report.errors


# --- Reglas del paquete ---
def test_missing_audio_file_is_reported(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    pack = write_pack(tmp_path, items, [make_unit([i["id"] for i in items])])
    (pack / "audio" / "hombre-1" / "w0001.opus").unlink()
    assert any("falta el audio audio/hombre-1/w0001.opus" in e for e in validate.validate_pack(pack).errors)


# --- Voces (RF-11.2) ---------------------------------------------------------------------
def _pack(tmp_path, items=None, **kwargs):
    items = items or [make_item(i) for i in range(1, 9)]
    return validate.validate_pack(write_pack(tmp_path, items, [make_unit([i["id"] for i in items])], **kwargs))


def test_pack_with_voices_is_valid(tmp_path):
    assert _pack(tmp_path).ok


def test_missing_voices_file_is_reported(tmp_path):
    assert any("falta voces.json" in e for e in _pack(tmp_path, voices=None).errors)


def test_unknown_voice_is_reported(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    items[0]["audio"]["duracion_ms"]["robot"] = 700
    assert any("voz desconocida robot" in e for e in _pack(tmp_path, items).errors)


def test_audio_without_the_default_voice_is_reported(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    del items[0]["audio"]["duracion_ms"]["mujer-1"]
    assert any("no tiene la voz por defecto" in e for e in _pack(tmp_path, items).errors)


@pytest.mark.parametrize("defaults", [0, 2])
def test_exactly_one_default_voice(tmp_path, defaults):
    voices = [dict(v, por_defecto=i < defaults) for i, v in enumerate(VOICES)]
    assert any("una sola voz por defecto" in e for e in _pack(tmp_path, voices=voices).errors)


def test_old_single_voice_audio_is_rejected(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    items[0]["audio"] = {"archivo": "audio/w0001.opus", "duracion_ms": 800, "voz": "x", "sintetica": True}
    assert not _pack(tmp_path, items).ok


def test_missing_licenses_file_is_reported(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    pack = write_pack(tmp_path, items, [make_unit([i["id"] for i in items])], licenses=False)
    assert any("LICENSES.md" in e for e in validate.validate_pack(pack).errors)


def test_item_outside_any_unit_and_unknown_item_are_reported(tmp_path):
    items = [make_item(i) for i in range(1, 10)]
    ids = [i["id"] for i in items[:8]] + ["w9999"]
    report = validate.validate_pack(write_pack(tmp_path, items, [make_unit(ids)]))
    assert any("no pertenece a ninguna unidad" in e for e in report.errors)
    assert any("w9999 no existe" in e for e in report.errors)


def test_duplicate_ids_are_reported(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    items.append(copy.deepcopy(items[0]))
    report = validate.validate_pack(write_pack(tmp_path, items, [make_unit([i["id"] for i in items[:8]])]))
    assert any("id repetido" in e for e in report.errors)


# --- Conteo de sílabas ---
@pytest.mark.parametrize(
    "hanzi, pinyin, ok",
    [
        ("那个", "nàge", True),
        ("没事儿", "méi shìr", True),
        ("一点儿", "yìdiǎnr", True),
        ("女儿", "nǚ'ér", True),
        ("西安", "Xī'ān", True),
        ("小", "xiǎo", True),
        ("你好", "nǐ", False),
        ("666", "liù liù liù", True),
        ("儿子", "érzi", True),
        ("女儿", "nǚ’ér", True),
        ("这儿", "zhèr", True),
        ("你去哪儿？", "Nǐ qù nǎr?", True),
    ],
)
def test_syllable_count(hanzi, pinyin, ok):
    report = validate.Report()
    validate.check_pinyin_matches_hanzi("x", hanzi, pinyin, report)
    assert report.ok is ok, report.errors


# --- Etapa "borrador sin audio" (T073: el audio llega en T076) ---
def without_audio(item: dict) -> dict:
    item = copy.deepcopy(item)
    item.pop("audio")
    for example in item["ejemplos"]:
        example.pop("audio")
    return item


def draft_pack(tmp_path, count: int = 8, **overrides) -> pathlib.Path:
    items = [without_audio(make_item(i, **overrides)) for i in range(1, count + 1)]
    return write_pack(tmp_path, items, [make_unit([i["id"] for i in items])])


def test_draft_without_audio_is_valid_in_draft_stage(tmp_path):
    report = validate.validate_pack(draft_pack(tmp_path), audio=False)
    assert report.ok, report.errors


def test_draft_without_audio_fails_the_full_stage(tmp_path):
    report = validate.validate_pack(draft_pack(tmp_path))
    assert any("'audio' is a required property" in e for e in report.errors)
    assert any("ejemplos.0" in e and "audio" in e for e in report.errors)


@pytest.mark.parametrize("change, fragment", [({"es": ""}, "es"), ({"estado": "verificado-nativo"}, "verificado-nativo")])
def test_draft_stage_keeps_every_other_rule(tmp_path, change, fragment):
    report = validate.validate_pack(draft_pack(tmp_path, **change), audio=False)
    assert any(fragment in e for e in report.errors), report.errors


def test_draft_stage_does_not_look_for_audio_files(tmp_path):
    items = [make_item(i) for i in range(1, 9)]
    pack = write_pack(tmp_path, items, [make_unit([i["id"] for i in items])])
    (pack / "audio" / "mujer-1" / "w0001.opus").unlink()
    assert validate.validate_pack(pack, audio=False).ok


def test_cli_draft_flag(tmp_path, capsys):
    assert validate.main(["--pack", str(draft_pack(tmp_path)), "--sin-audio"]) == 0
    assert validate.main(["--pack", str(tmp_path)]) == 1


# --- Partículas de tono neutro: un solo carácter sin marca es válido; dos, no ---
@pytest.mark.parametrize("hanzi, pinyin, ok", [("吗", "ma", True), ("们", "men", True), ("你们", "nimen", False)])
def test_neutral_particles_may_have_no_tone_mark(tmp_path, hanzi, pinyin, ok):
    items = [make_item(i) for i in range(1, 9)]
    items[0].update(hanzi=hanzi, pinyin=pinyin, pinyin_habla=pinyin)
    report = validate.validate_pack(write_pack(tmp_path, items, [make_unit([i["id"] for i in items])]))
    assert report.ok is ok, report.errors
