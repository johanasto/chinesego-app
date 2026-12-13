"""Pruebas del recorte de fuentes (T019) con una fuente mínima construida en la prueba."""
import importlib.util
import pathlib

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SUBSET = pathlib.Path(__file__).resolve().parents[2] / "fonts" / "subset.py"
spec = importlib.util.spec_from_file_location("subset_tool", SUBSET)
subset_tool = importlib.util.module_from_spec(spec)
spec.loader.exec_module(subset_tool)

CHARS = {"A": 0x41, "你": 0x4F60, "好": 0x597D, "龙": 0x9F99}


def square() -> object:
    pen = TTGlyphPen(None)
    pen.moveTo((0, 0))
    pen.lineTo((0, 500))
    pen.lineTo((500, 500))
    pen.lineTo((500, 0))
    pen.closePath()
    return pen.glyph()


def build_font(path: pathlib.Path) -> None:
    names = [".notdef"] + [f"g{cp:04X}" for cp in CHARS.values()]
    builder = FontBuilder(1000, isTTF=True)
    builder.setupGlyphOrder(names)
    builder.setupCharacterMap({cp: f"g{cp:04X}" for cp in CHARS.values()})
    builder.setupGlyf({name: square() for name in names})
    builder.setupHorizontalMetrics({name: (600, 0) for name in names})
    builder.setupHorizontalHeader(ascent=800, descent=-200)
    builder.setupNameTable({"familyName": "LXGW WenKai", "styleName": "Regular"})
    builder.setupOS2()
    builder.setupPost()
    builder.save(str(path))


def test_subset_keeps_only_used_characters_and_renames_family(tmp_path):
    source = tmp_path / "original.ttf"
    build_font(source)

    sizes = subset_tool.subset_font(source, "A你好", "MDC Kai", tmp_path / "out" / "MDCKai")

    assert set(sizes) == {".ttf", ".woff2"}
    for suffix in (".ttf", ".woff2"):
        font = TTFont(str(tmp_path / "out" / f"MDCKai{suffix}"))
        cmap = font.getBestCmap()
        assert 0x4F60 in cmap and 0x597D in cmap
        assert 0x9F99 not in cmap  # 龙 no se usa: fuera
        names = {r.nameID: r.toUnicode() for r in font["name"].names}
        assert names[1] == "MDC Kai"
        assert all("LXGW" not in value for value in names.values())


def test_collect_text_reads_content_files(tmp_path):
    (tmp_path / "items.json").write_text('{"hanzi": "谢谢"}', encoding="utf-8")
    text = subset_tool.collect_text([tmp_path])
    assert "谢" in text and "A" in text and "¿" in text
