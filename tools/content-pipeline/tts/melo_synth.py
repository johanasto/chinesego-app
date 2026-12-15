"""Síntesis con MeloTTS-Chinese (MIT), con los tonos de `pinyin_habla` (T076).

Se ejecuta con el Python del entorno de MeloTTS (ver tts/README.md):
    python -I tts/melo_synth.py plan.json content/packs/hsk1/audio melo-zh
"""

import json
import pathlib
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]

import torch  # noqa: E402
from melo.api import TTS  # noqa: E402
from melo.text import chinese, chinese_mix  # noqa: E402

from audio_tones import ToneMismatch, melo_take  # noqa: E402
from encode import load_progress, save_durations, to_opus  # noqa: E402

state: dict = {}


def with_our_tones(original):
    """MeloTTS llama a g2p frase por frase: cada frase toma sus sílabas del plan."""

    def g2p(*args, **kwargs):
        phones, tones, word2ph = original(*args, **kwargs)
        return _apply(phones, tones, word2ph)

    return g2p


def _apply(phones, tones, word2ph):
    if state.get("failed"):
        return phones, tones, word2ph
    try:
        tones, used = melo_take(phones, tones, state["tones"], state["syllables"])
    except ToneMismatch as exc:
        state["failed"] = str(exc)
        return phones, tones, word2ph
    state["tones"], state["syllables"] = state["tones"][used:], state["syllables"][used:]
    return phones, tones, word2ph


# Con language="ZH", MeloTTS usa por dentro el modo «ZH_MIX_EN» (módulo chinese_mix).
chinese.g2p = with_our_tones(chinese.g2p)
chinese_mix.g2p = with_our_tones(chinese_mix.g2p)


def main(plan_file: str, audio_dir: str, voice_id: str) -> int:
    plan = json.loads(pathlib.Path(plan_file).read_text(encoding="utf-8"))
    out_dir = pathlib.Path(audio_dir) / voice_id
    tts = TTS(language="ZH", device="cpu")
    speaker = tts.hps.data.spk2id["ZH"]
    durations, warnings = load_progress(out_dir)
    with tempfile.TemporaryDirectory() as tmp:
        for entry in plan:
            if entry["key"] in durations:
                continue
            torch.manual_seed(0)  # MeloTTS tiene azar: así el audio sale igual cada vez
            state.clear()
            state.update(tones=list(entry["tones"]), syllables=list(entry["syllables"]))
            wav = pathlib.Path(tmp) / f"{entry['key']}.wav"
            tts.tts_to_file(entry["text"], speaker, str(wav), speed=1.0, quiet=True)
            if state.get("failed") or state["tones"]:
                warnings.append(f"{entry['key']}\t{entry['text']}\ttonos del motor en parte: {state.get('failed', 'sobran sílabas del plan')}")
            durations[entry["key"]] = to_opus(wav, out_dir / f"{entry['key']}.opus")
            if len(durations) % 10 == 0:
                save_durations(out_dir, durations, warnings)
    save_durations(out_dir, durations, warnings, final=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(*sys.argv[1:4]))
