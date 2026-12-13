"""Validador del contenido (T021). Provisional: hoy solo comprueba que la semilla es JSON válido."""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SEED = ROOT / "content" / "seed" / "chunks-semilla.jsonl"


def main() -> int:
    errors = 0
    for number, line in enumerate(SEED.read_text(encoding="utf-8").splitlines(), start=1):
        if not line.strip():
            continue
        try:
            json.loads(line)
        except json.JSONDecodeError as error:
            errors += 1
            print(f"línea {number}: {error}")
    print(f"{SEED.name}: {'OK' if errors == 0 else f'{errors} errores'}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
