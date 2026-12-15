"""Paso común a las voces: WAV → Opus mono de 40 kbps con volumen igualado, y su duración."""

from __future__ import annotations

import json
import pathlib
import subprocess


# Recorta el silencio del principio (deja 80 ms) y del final (deja 150 ms). Kokoro v1.0 deja
# ~0,4 s delante y ~1 s detrás: con ese silencio el audio tarda en empezar (RNF-03).
TRIM = (
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,"
    "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,"
)


def to_opus(wav: pathlib.Path, out: pathlib.Path, trim: bool = False) -> int:
    """Convierte y devuelve la duración en milisegundos."""
    out.parent.mkdir(parents=True, exist_ok=True)
    filters = (TRIM if trim else "") + "loudnorm=I=-18:TP=-1.5:LRA=11"
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-af", filters,
         "-ac", "1", "-ar", "48000", "-c:a", "libopus", "-b:a", "40k", str(out)],
        check=True,
    )
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(out)],
        check=True, capture_output=True, text=True,
    )
    return round(float(json.loads(probe.stdout)["format"]["duration"]) * 1000)


def load_progress(voice_dir: pathlib.Path) -> tuple[dict[str, int], list[str]]:
    """Lo ya generado (para retomar si el proceso se corta)."""
    durations_file, warnings_file = voice_dir / "duraciones.json", voice_dir / "avisos.txt"
    durations = json.loads(durations_file.read_text()) if durations_file.is_file() else {}
    durations = {k: v for k, v in durations.items() if (voice_dir / f"{k}.opus").is_file()}
    warnings = warnings_file.read_text().splitlines() if warnings_file.is_file() else []
    return durations, [w for w in warnings if w.split("\t")[0] in durations]


def save_durations(voice_dir: pathlib.Path, durations: dict[str, int], warnings: list[str], final: bool = False) -> None:
    voice_dir.mkdir(parents=True, exist_ok=True)
    tmp = voice_dir / "duraciones.json.tmp"
    tmp.write_text(json.dumps(durations, ensure_ascii=False, indent=0, sort_keys=True) + "\n")
    tmp.replace(voice_dir / "duraciones.json")
    warnings_file = voice_dir / "avisos.txt"
    if warnings:
        warnings_file.write_text("\n".join(warnings) + "\n")
    elif warnings_file.exists():
        warnings_file.unlink()
    if final:
        print(f"{len(durations)} audios en {voice_dir}; {len(warnings)} avisos")
