# 05 · Resumen de la auditoría (una página)

Fecha: 13-12-2026. Detalle en 01 (crítica), 02 (herramientas), 03 (gamificación) y 04 (estimación).

## Los 10 cambios más importantes, ordenados por impacto

| # | Cambio | Por qué | Hallazgos |
|---|---|---|---|
| 1 | **Audio: dejar Azure F0. Por defecto, TTS local y libre (MeloTTS, licencia MIT) generado una vez en tu PC. Azure S0 (≈ US$ 2–5, un solo pago) solo con tu permiso.** | Los términos de Microsoft dan derecho a usar el audio solo a los clientes **de pago**, y la cuenta pide tarjeta. Esto rompía el "costo cero". | A-09, A-32 |
| 2 | **Números del contenido fijados: 2.000 palabras + 700 chunks = 2.700 ítems.** Las proporciones estándar/coloquial pasan a medir la *exposición en la sesión*, no el número de ítems. **1 tarjeta FSRS por ítem.** | Las cifras daban ~2.200 chunks en vez de 700, y 4 tarjetas por ítem cuadruplicaban el trabajo. | A-03, A-16 |
| 3 | **v0.1 recortada a "estudio HSK1 cada día en mi teléfono"**, con actualizaciones automáticas (OTA) desde el primer día. La curva de tono pasa a la v0.2, con una prueba técnica de 1 día en la v0.1. | Es el mayor riesgo para el calendario: ahorra unas 4 a 8 semanas. | A-30, A-04, R1 |
| 4 | **Pinyin en dos campos** (`pinyin` de diccionario y `pinyin_habla` con todos los cambios de tono) + **esquema JSON con listas cerradas** + la semilla corregida. | Ahora mismo la regla es inconsistente, y hay 2 errores de significado (然后/以后 y la traducción literal de 不好意思). | A-14, A-24, L-01…L-16 |
| 5 | **Estados de revisión honestos**: `borrador-ia` → `revisado-ia` → `revisado-humano` → `verificado-nativo`, con un aviso visible. El ROL deja de decir "soy nativo". | Dos modelos que coinciden no son una verificación. | A-11 |
| 6 | **Gamificación basada en evidencia**: "semanas constantes" en vez de una racha que se rompe, día mínimo bajo, reparar sin culpa, plan "si… entonces…" con recordatorio local, y sellos por *dominio* en unidades cortas. | Una racha rota deja la motivación por debajo de no tener racha. Los planes "si… entonces…" son lo que más ayuda (d = 0,65). | 03: G1–G11 |
| 7 | **Local-first realista**: el *núcleo* funciona sin conexión, y lo que va en línea (pronunciación, roleplay con LLM) tiene modo degradado (diálogos guionados). Ollama solo en tu PC. | P3 contradecía RF-07b y RF-08, y Qwen no corre en un teléfono. | A-01, A-10, A-12 |
| 8 | **Spec Kit actualizado**: comandos con guion (`/speckit-specify`…). Si no instalas Python, uv y PowerShell 7, se usa el plan B a mano. | Los nombres viejos fallarían, y tu PowerShell 5.1 quedará sin soporte. | A-08 |
| 9 | **Tipografía y licencias**: el texto de estudio siempre en forma estándar (el pincel es decorativo), las fuentes recortadas se **renombran** (LXGW y Noto reservan su nombre), y el audio de Tatoeba queda fuera. | Contradicción con P13, y el recorte de fuentes violaría la licencia OFL. | A-02, A-38, A-36 |
| 10 | **Web y datos seguros**: cabeceras COOP/COEP, `storage.persist()`, instalación obligatoria en el iPhone, hosting en Cloudflare, **respaldo del progreso y de la keystore**, y contraste 3:1 para los elementos gráficos. | Sin esto, SQLite web no funciona, Safari puede borrar los datos y perder la keystore impide actualizar la app. | A-25, A-23, A-33, A-21, A-07 |

## Fechas (escenario realista, detalle en 04)
- **v0.1 en tu teléfono: domingo 21-02-2027.** Optimista: 24-01-2027. Pesimista: 04-04-2027.
- **v0.4 (contenido HSK 1–4 completo): domingo 10-10-2027.** Optimista: 13-06-2027. Pesimista: 26-03-2028.

## Herramientas (detalle en 02)
- **Ya tienes lo necesario** para empezar: learn, frontend-design, code-review y design.
- **Más adelante**:
  - Spec Kit v1.5 y el plugin oficial de Expo.
  - `@playwright/test` y `axe-core` como dependencias de desarrollo.
- **Descartar**: security-guidance (gasta demasiada cuota de Pro) y los catálogos de la comunidad.
- **Propuestos**: 3 subagentes propios (`linguista-nativo`, `revisor-diseno` y `revisor-arquitectura`), **sin crear hasta tu OK**.

## Preguntas para ti (máximo 5)

1. **Audio:** ¿aceptas pagar una sola vez ≈ US$ 2–5 en Azure S0 por voces de mejor calidad, o mantenemos el costo cero estricto con TTS local (MeloTTS)? El prompt v3.1 usa el local por defecto.
2. **Spec Kit:** ¿quieres que, con tu OK, instale Python 3.11, uv y PowerShell 7 para usar Spec Kit, o prefieres el plan B (los mismos documentos creados a mano, sin instalar nada)?
3. **Recorte de la v0.1:** ¿aceptas que la curva de tono en vivo pase a la v0.2 (con una prueba técnica de 1 día en la v0.1) a cambio de tener la app en tu teléfono ~1–2 meses antes?
4. **Revisor nativo:** ¿tienes acceso a algún hablante nativo de mandarín (amigo, colega o intercambio de idiomas) que pueda revisar ~30 minutos por semana? Si no, el contenido se queda como `revisado-ia` con un aviso visible.
5. **Subagentes:** ¿creo los 3 subagentes propios en `.claude/agents/` cuando arranque el PASO 0?
