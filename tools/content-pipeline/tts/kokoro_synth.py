"""Síntesis con Kokoro-82M v1.1-zh (Apache-2.0), con los tonos de `pinyin_habla` (T076).

Se ejecuta con el Python del entorno de Kokoro (ver tts/README.md):
    python -I tts/kokoro_synth.py plan.json content/packs/hsk1/audio kokoro-zf001 zf_001
"""

import json
import pathlib
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]

import soundfile as sf  # noqa: E402
from kokoro import KModel, KPipeline  # noqa: E402

from audio_tones import ToneMismatch, kokoro_with_tones  # noqa: E402
from encode import load_progress, save_durations, to_opus  # noqa: E402

REPO = "hexgrad/Kokoro-82M-v1.1-zh"


def main(plan_file: str, audio_dir: str, voice_id: str, voice: str) -> int:
    plan = json.loads(pathlib.Path(plan_file).read_text(encoding="utf-8"))
    out_dir = pathlib.Path(audio_dir) / voice_id
    g2p = KPipeline(lang_code="z", repo_id=REPO, model=False)
    tts = KPipeline(lang_code="z", repo_id=REPO, model=KModel(repo_id=REPO).eval())
    durations, warnings = load_progress(out_dir)
    with tempfile.TemporaryDirectory() as tmp:
        for entry in plan:
            if entry["key"] in durations:
                continue
            phonemes = "".join(r.phonemes for r in g2p(entry["text"]))
            try:
                phonemes = kokoro_with_tones(phonemes, entry["tones"])
            except ToneMismatch as exc:
                warnings.append(f"{entry['key']}\t{entry['text']}\ttonos del motor: {exc}")
            audio = [r.audio.numpy() for r in tts.generate_from_tokens(phonemes, voice=voice, speed=1.0)]
            wav = pathlib.Path(tmp) / f"{entry['key']}.wav"
            sf.write(wav, audio[0] if len(audio) == 1 else __import__("numpy").concatenate(audio), 24000)
            durations[entry["key"]] = to_opus(wav, out_dir / f"{entry['key']}.opus")
            if len(durations) % 10 == 0:
                save_durations(out_dir, durations, warnings)
    save_durations(out_dir, durations, warnings, final=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(*sys.argv[1:5]))
