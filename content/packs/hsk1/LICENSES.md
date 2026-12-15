# Licencias del paquete HSK 1

Generado por `tools/content-pipeline/build_hsk1.py`. No se edita a mano.

| Fuente | Licencia | Usos |
|---|---|---|
| Tatoeba (ejemplos) | CC BY 2.0 FR | 265 |
| Temario HSK 2025 (ofou/hsk) + borrador IA | CC BY-SA 4.0 | 300 |
| borrador IA | CC BY-SA 4.0 | 99 |
| borrador IA (ejemplos) | CC BY-SA 4.0 | 143 |
| semilla del autor | CC BY-SA 4.0 | 9 |

## Atribuciones

- **Temario HSK 2025**: lista de palabras, pinyin y niveles de ofou/hsk (licencia MIT), a partir del 《HSK考试大纲》 (2025).
- **Tatoeba** (https://tatoeba.org): frases de ejemplo en chino y su traducción al español, CC BY 2.0 FR. El número de cada frase va en el campo `fuente` del ejemplo. Si dice «traducción adaptada», el español se cambió en la revisión (por ejemplo, a español de Latinoamérica); el chino solo se normaliza a puntuación de ancho completo.
- **CC-CEDICT** (MDBG, CC BY-SA 4.0): solo se usa para descartar caracteres tradicionales; no se copia ningún texto suyo.
- **Borrador IA**: traducciones, notas de uso, chunks y ejemplos propios, CC BY-SA 4.0. Estado de los ítems: `revisado-ia` (ver REVISION.md).

## Voces

El audio es voz sintética, generada una vez con TTS locales y libres (`tools/content-pipeline/tts/`). Los tonos siguen el `pinyin_habla` de cada ítem. Cada voz está en `audio/<voz>/`.

- **Mujer 1** (por defecto): Kokoro-82M v1.1-zh (`zf_001`), Apache-2.0.
- **Mujer 2**: MeloTTS-Chinese (`ZH`), MIT.
- **Hombre 1**: Kokoro-82M v1.0 (`zm_yunxi`), Apache-2.0.
- **Hombre 2**: Kokoro-82M v1.0 (`zm_yunjian`), Apache-2.0.
