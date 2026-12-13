"""Recorte y renombrado de fuentes (T019, RNF-06).

Deja en la fuente solo los caracteres que usa el contenido (más ASCII y puntuación) y le
cambia el nombre de familia: las licencias OFL de LXGW WenKai y Noto reservan su nombre
para la fuente original, así que una versión modificada debe llamarse distinto.

Uso:
    python tools/fonts/subset.py --font LXGWWenKai-Regular.ttf --family "MDC Kai" \\
        --text-from content/packs/hsk1 --out assets/fonts/MDCKai
Genera MDCKai.ttf (Android) y MDCKai.woff2 (web), y añade la atribución a LICENSES.md.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import string
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

BASE_TEXT = string.printable + "áéíóúüñÁÉÍÓÚÜÑ¿¡«»—–…·、。，！？：；（）《》“”‘’"
FAMILY_NAME_IDS = (1, 4, 6, 16, 17)  # familia, nombre completo, PostScript, tipográfica


def collect_text(paths: list[pathlib.Path]) -> str:
    """Todos los caracteres de los .json/.jsonl/.md bajo las rutas dadas."""
    chars: set[str] = set(BASE_TEXT)
    for root in paths:
        files = [root] if root.is_file() else [p for p in root.rglob("*") if p.suffix in {".json", ".jsonl", ".md", ".ts", ".tsx"}]
        for file in files:
            chars.update(file.read_text(encoding="utf-8"))
    return "".join(sorted(c for c in chars if c.isprintable()))


def rename(font: TTFont, family: str) -> None:
    postscript = family.replace(" ", "")
    style = "Regular"
    names = {1: family, 4: f"{family} {style}", 6: f"{postscript}-{style}", 16: family, 17: style, 2: style}
    table = font["name"]
    for record in list(table.names):
        if record.nameID in FAMILY_NAME_IDS or record.nameID == 3:
            table.removeNames(nameID=record.nameID)
    for name_id, value in names.items():
        table.setName(value, name_id, 3, 1, 0x409)  # Windows, Unicode BMP, inglés
        table.setName(value, name_id, 1, 0, 0)  # Mac, Roman
    table.setName(f"{postscript}-{style};subset", 3, 3, 1, 0x409)


def subset_font(source: pathlib.Path, text: str, family: str, out_stem: pathlib.Path) -> dict[str, int]:
    out_stem.parent.mkdir(parents=True, exist_ok=True)
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    options.hinting = False
    sizes: dict[str, int] = {}
    for flavor, suffix in ((None, ".ttf"), ("woff2", ".woff2")):
        font = subset.load_font(str(source), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(text=text)
        subsetter.subset(font)
        rename(font, family)
        font.flavor = flavor
        target = out_stem.with_suffix(suffix)
        font.save(str(target))
        sizes[suffix] = target.stat().st_size
    return sizes


def main(argv: list[str]) -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--font", type=pathlib.Path, required=True)
    parser.add_argument("--family", required=True, help='Nombre nuevo, p. ej. "MDC Kai"')
    parser.add_argument("--text-from", type=pathlib.Path, nargs="+", required=True)
    parser.add_argument("--out", type=pathlib.Path, required=True, help="ruta sin extensión")
    parser.add_argument("--license", default="SIL Open Font License 1.1")
    parser.add_argument("--original", required=True, help="nombre y autor de la fuente original")
    args = parser.parse_args(argv)

    text = collect_text(args.text_from)
    sizes = subset_font(args.font, text, args.family, args.out)
    print(json.dumps({"familia": args.family, "caracteres": len(text), "bytes": sizes}, ensure_ascii=False))

    licenses = args.out.parent / "LICENSES.md"
    entry = f"- **{args.family}**: recorte de {args.original}. Licencia: {args.license}. Renombrada por la reserva de nombre de la licencia.\n"
    existing = licenses.read_text(encoding="utf-8") if licenses.is_file() else "# Fuentes y licencias\n\n"
    if entry not in existing:
        licenses.write_text(existing + entry, encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
