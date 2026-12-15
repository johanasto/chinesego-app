"""Síntesis con Kokoro-82M (Apache-2.0), con los tonos de `pinyin_habla` (T076).

Dos modelos: v1.1-zh (por defecto; voces zf_001…) y v1.0 (`hexgrad/Kokoro-82M`; voces
zm_yunxi, zm_yunjian…). Se ejecuta con el Python del entorno de Kokoro (ver tts/README.md):
    python -I tts/kokoro_synth.py plan.json content/packs/hsk1/audio kokoro-zf001 zf_001
    python -I tts/kokoro_synth.py plan.json content/packs/hsk1/audio kokoro-yunxi zm_yunxi hexgrad/Kokoro-82M
"""

import json
import pathlib
import re
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]

import soundfile as sf  # noqa: E402
from kokoro import KModel, KPipeline  # noqa: E402

from audio_tones import ToneMismatch, hanzi_plan, kokoro_with_tones  # noqa: E402
from encode import load_progress, save_durations, to_opus  # noqa: E402

REPO = "hexgrad/Kokoro-82M-v1.1-zh"
REPO_V10 = "hexgrad/Kokoro-82M"
HAN = re.compile(r"[\u4e00-\u9fff]+|[^\u4e00-\u9fff]+")


def v10_phonemes(text: str, syllables: list[str], tones: list[int]) -> str:
    """Kokoro v1.0 lee el pinyin del diccionario (pypinyin), sin los cambios de tono del habla
    (很好 «hěn hǎo»). Aquí se escriben sus fonemas a partir de las sílabas y los tonos del
    plan, con la misma partición en palabras (jieba) y la misma puntuación que misaki."""
    import jieba
    from misaki.zh import ZHG2P

    plan = iter(hanzi_plan(text, syllables, tones))

    def ipa(unit: tuple[str, int] | None) -> str:
        if unit is None:  # el 儿 de un erhua ya va en su sílaba
            return ""
        syllable, tone = unit[0].replace("ü", "v"), unit[1]
        if syllable.endswith("r") and syllable != "er":
            return ZHG2P.py2ipa(f"{syllable[:-1]}{tone}") + "ɚ"
        return ZHG2P.py2ipa(f"{syllable}{tone}")

    out = ""
    for segment in HAN.findall(ZHG2P.map_punctuation(text)):
        if "\u4e00" <= segment[0] <= "\u9fff":
            out += " ".join("".join(ipa(next(plan)) for _ in word) for word in jieba.lcut(segment, cut_all=False))
        else:
            out += segment
    return out.replace(chr(815), "")


def main(plan_file: str, audio_dir: str, voice_id: str, voice: str, repo: str = REPO) -> int:
    plan = json.loads(pathlib.Path(plan_file).read_text(encoding="utf-8"))
    out_dir = pathlib.Path(audio_dir) / voice_id
    g2p = KPipeline(lang_code="z", repo_id=repo, model=False)
    tts = KPipeline(lang_code="z", repo_id=repo, model=KModel(repo_id=repo).eval())
    durations, warnings = load_progress(out_dir)
    with tempfile.TemporaryDirectory() as tmp:
        for entry in plan:
            if entry["key"] in durations:
                continue
            try:
                if repo == REPO_V10:
                    phonemes = v10_phonemes(entry["text"], entry["syllables"], entry["tones"])
                else:
                    phonemes = kokoro_with_tones("".join(r.phonemes for r in g2p(entry["text"])), entry["tones"])
            except ToneMismatch as exc:
                warnings.append(f"{entry['key']}\t{entry['text']}\ttonos del motor: {exc}")
                phonemes = "".join(r.phonemes for r in g2p(entry["text"]))
            audio = [r.audio.numpy() for r in tts.generate_from_tokens(phonemes, voice=voice, speed=1.0)]
            wav = pathlib.Path(tmp) / f"{entry['key']}.wav"
            sf.write(wav, audio[0] if len(audio) == 1 else __import__("numpy").concatenate(audio), 24000)
            durations[entry["key"]] = to_opus(wav, out_dir / f"{entry['key']}.opus", trim=repo == REPO_V10)
            if len(durations) % 10 == 0:
                save_durations(out_dir, durations, warnings)
    save_durations(out_dir, durations, warnings, final=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(*sys.argv[1:6]))
