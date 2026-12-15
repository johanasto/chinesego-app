# Síntesis de voz (T076, RF-11.2)

Genera el audio del paquete en 4 voces. Las voces están en `../voces.json`. Lo que se oye
sigue los tonos de `pinyin_habla`: `../audio_tones.py` los pone en lugar de los que calcula
cada motor, que a veces se equivoca (只 «zhǐ», 喂 «wèi»…).

| Voz | Motor | Licencia |
|---|---|---|
| `kokoro-zf001` | Kokoro-82M v1.1-zh (`hexgrad/Kokoro-82M-v1.1-zh`) | Apache-2.0 |
| `kokoro-yunxi`, `kokoro-yunjian` | Kokoro-82M v1.0 (`hexgrad/Kokoro-82M`) | Apache-2.0 |
| `melo-zh` | MeloTTS-Chinese (`myshell-ai/MeloTTS`) | MIT |

## Qué hace falta

- Linux (en Windows, MeloTTS necesita Docker o WSL2), `ffmpeg` con `libopus` y `uv`.
- Red hacia PyPI, GitHub y huggingface.co (`huggingface.co`, `cdn-lfs.hf.co`,
  `cdn-lfs-us-1.hf.co`, `cas-bridge.xethub.hf.co`, `us.aws.cdn.hf.co`). Con
  `HF_HUB_DISABLE_XET=1` no hace falta `cas-server.xethub.hf.co`.
- Unos 12 GB de disco para los dos entornos de Python: torch se instala desde PyPI.

## Entornos (fuera del repositorio)

```bash
uv venv -p 3.12 kokoro-venv
VIRTUAL_ENV=$PWD/kokoro-venv uv pip install "kokoro>=0.9.4" "misaki[zh]>=0.9.4" soundfile

git clone --depth 1 https://github.com/myshell-ai/MeloTTS.git melo-src
uv venv -p 3.10 melo-venv
grep -v gradio melo-src/requirements.txt > melo-req.txt
VIRTUAL_ENV=$PWD/melo-venv uv pip install -r melo-req.txt "torch<2.6" "torchaudio<2.6" "setuptools<70"
VIRTUAL_ENV=$PWD/melo-venv uv pip install --no-deps -e melo-src
# MeloTTS carga el diccionario japonés aunque solo se use chino: basta el pequeño.
SP=melo-venv/lib/python3.10/site-packages; rm -rf $SP/unidic/dicdir; cp -r $SP/unidic_lite/dicdir $SP/unidic/dicdir
NLTK_ALLOW_PROXIED_URLOPEN=1 melo-venv/bin/python -c "import nltk; [nltk.download(p, download_dir='melo-venv/nltk_data') for p in ('cmudict','averaged_perceptron_tagger','averaged_perceptron_tagger_eng')]"
```

## Generar

Desde `tools/content-pipeline/`:

```bash
.venv/bin/python -I audio_tones.py ../../content/packs/hsk1/items.json /tmp/plan.json
export HF_HUB_DISABLE_XET=1 OMP_NUM_THREADS=1
A=../../content/packs/hsk1/audio
kokoro-venv/bin/python -I tts/kokoro_synth.py /tmp/plan.json $A kokoro-zf001 zf_001 &
kokoro-venv/bin/python -I tts/kokoro_synth.py /tmp/plan.json $A kokoro-yunxi zm_yunxi hexgrad/Kokoro-82M &
kokoro-venv/bin/python -I tts/kokoro_synth.py /tmp/plan.json $A kokoro-yunjian zm_yunjian hexgrad/Kokoro-82M &
melo-venv/bin/python -I tts/melo_synth.py /tmp/plan.json $A melo-zh &
wait
.venv/bin/python -I -c "import sys; sys.path.insert(0,'.'); import build_hsk1; sys.exit(build_hsk1.main())"
```

- Cada voz escribe `audio/<voz>/<clave>.opus` (Opus mono de 40 kbps con el volumen
  igualado) y `audio/<voz>/duraciones.json`. Si el proceso se corta, al volver a lanzarlo
  sigue donde iba.
- `audio/<voz>/avisos.txt` lista los textos en que el motor partió las sílabas de otra
  forma. En esos se usan los tonos del propio motor.
- `build_hsk1.py` pone las duraciones en `items.json`, copia `voces.json` y añade las voces a
  `LICENSES.md`.
- Las voces de hombre usan Kokoro v1.0: son las voces chinas de hombre más citadas de Kokoro (zm_yunxi y zm_yunjian), y v1.1-zh no las trae. v1.0 lee el pinyin del diccionario, sin cambios de tono, así que `kokoro_synth.py` escribe sus fonemas a partir de las sílabas y los tonos del plan (`hanzi_plan` en `../audio_tones.py`).
- Un proceso por voz y un hilo por proceso (`OMP_NUM_THREADS=1`) es más rápido que dejar que
  los procesos compitan por los núcleos.
- MeloTTS tiene azar: se fija la semilla en cada texto para que el audio salga igual.
