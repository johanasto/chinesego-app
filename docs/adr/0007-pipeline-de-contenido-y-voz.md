# 0007 — Pipeline de contenido y voz sintética (fuera de la app)

**Estado:** propuesta (2026-12-13)

## Contexto
- La v0.1 necesita todo HSK 1 (≈ 400 ítems) con pinyin, pinyin hablado, traducción,
  ejemplo y audio (RF-03.1, VII).
- Costo cero; la licencia debe permitir uso comercial (XII).
- Se ejecuta una vez en el PC del usuario (Windows 10, solo CPU) y produce archivos
  versionados que la app empaqueta. La app nunca llama a estos programas.

## Decisión
| Paso | Herramienta | Licencia | Nota |
|---|---|---|---|
| Lista de palabras por nivel | **ofou/HSK3.0** (refleja el temario de 2025: 300/500/1000/2000) | MIT | Se contrastan los conteos con el PDF oficial |
| Definiciones de apoyo | **CC-CEDICT** (mdbg) | CC BY-SA 4.0 | Se guardan en un archivo aparte, con atribución; el español lo redacta y revisa la IA |
| Frases de ejemplo | **Tatoeba** cmn–spa y cmn–eng | CC BY 2.0 FR | Se guarda el id de cada frase para la atribución |
| Pinyin y cambios de tono | **pypinyin 0.55** con `tone_sandhi=True` + lista de excepciones hecha a mano (了, 得, 地, 着, 那个, 哪个, tonos neutros) | MIT | pypinyin no aplica el tono neutro por reglas: la lista manual lo cubre |
| Voz | **MeloTTS-Chinese** en Docker o WSL2 (Python 3.10) | MIT (código y pesos) | Sin mantenimiento desde 2024; erhua débil |
| Voz de respaldo | **Kokoro-82M v1.1-zh** | Apache-2.0 | Rápido en CPU; se compara a oído con MeloTTS |
| Fuentes recortadas | **fontTools** (`pyftsubset`, WOFF2, renombrado de la familia) | MIT | El renombrado es obligatorio (nombres reservados) |
| Validación | Esquema JSON + script propio (niveles, pinyin, licencias, audio presente) | — | Falla la carga si algo no cumple |

Fuentes (verificadas el 13-12-2026):
- https://github.com/ofou/HSK3.0
- https://www.mdbg.net/chinese/dictionary?page=cc-cedict
- https://tatoeba.org/en/downloads
- https://pypinyin.readthedocs.io/zh_CN/master/usage.html
- https://github.com/myshell-ai/MeloTTS
- https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh
- https://fonttools.readthedocs.io/en/latest/subset/index.html

## Descartados por licencia
- Spark-TTS y F5-TTS: no comerciales.
- IndexTTS-2: licencia propia con restricciones.
- CosyVoice: la etiqueta dice Apache, pero la ficha dice "solo académico". Es
  contradictorio, así que no se usa.
- Edge-TTS y Azure: ver la decisión de TTS local en la bitácora.

## Consecuencias
- El pipeline vive en `tools/content-pipeline/` (Python, con su propio entorno), separado
  de la app.
- Docker Desktop o WSL2 son gratuitos para uso personal, pero **instalarlos requiere el OK
  del usuario**. Si no los quiere, se usa solo Kokoro, que se instala con pip.
- Riesgo: el erhua y los polifónicos pueden sonar mal. Por eso un humano escucha una
  muestra de cada voz antes de generar todo (RP-03).
- Cómo se prueba:
  - pruebas del validador con datos buenos y malos
  - comparación del pinyin generado contra una muestra revisada de 50 ítems
