# 04 · Estimación de tiempo

Fecha de inicio: **domingo 13-12-2026**.

Este documento es casi todo **OPINIÓN**: son estimaciones. Los únicos hechos verificados son los límites del plan Pro, en la sección 1.

---

## 1. Supuestos

### Hechos (VERIFICADOS)

**Límites del plan Pro:**
- Tiene dos límites: una **sesión de 5 horas** y un **límite semanal** que cuenta todos los modelos.
- Claude (chat) y Claude Code **comparten** esos límites.
- Anthropic **no publica cuántos mensajes caben** en cada ventana.
- Fuentes:
  - https://support.claude.com/en/articles/8325606-what-is-the-pro-plan
  - https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan

**Mejora del límite semanal:**
- Desde el 14-09-2026, el límite semanal de Claude Code es un 25 % mayor que antes.
- Las ventanas de 5 horas no cambiaron.
- Fuente: https://support.claude.com/en/articles/15910845-claude-code-may-july-2026-weekly-limits-promotion

**Modelos:**
- En Pro, el modelo por defecto de Claude Code es Opus 5.5.
- Los modelos Fable **no** están incluidos en Pro: solo se usan pagando créditos.
- Fuentes:
  - https://code.claude.com/docs/en/model-config
  - https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan

### Tu dedicación
- **1 h al día de lunes a viernes + 3 h al día sábado y domingo = 11 h por semana.**

### Supuestos míos (OPINIÓN)

**Mi trabajo y las ventanas de Pro:**
- Una ventana de 5 h de Pro rinde entre **1,5 y 3 horas de trabajo útil mío**: escribir código, ejecutar pruebas y corregir. Lo exacto depende de cuánto contexto lea y de si uso agentes.
- Calculo unas **8 ventanas útiles por semana**, una al día más alguna extra en fin de semana. El límite semanal puede bajar esa cifra.
- Trabajo cuando tú abres la sesión. Puedo avanzar varias tareas seguidas sin ti, pero cada fase y cada versión necesitan tu OK.

**Tu tiempo:**
- Tus 11 h semanales son el cuello de botella real, no mis horas.
- El 40 % de tu tiempo se va a revisar specs y aprobar. El 60 % a probar en el teléfono y validar contenido.

**Calendario:**
- Fiestas de fin de año: cuento **1 semana perdida** entre el 24-12 y el 01-01.

**Alcance:**
- Se aplica el recorte de la v0.1 que propongo en la Tarea A (hallazgo A-30). Sin el recorte, suma un 60–80 % a la v0.1.

---

## 2. Trabajo por versión y por bloque

Unidades:
- **Claude h** = horas de trabajo mío.
- **Ventanas** = ventanas de 5 h de Pro.
- **Tú h** = tus horas de revisión y prueba.

Contenido de cada versión:
- **v0.1**, con el recorte: fichas, FSRS, ritmos, sesión diaria, audio pregrabado, grabarte y escucharte, temas, export/import, sellos simples y actualizaciones automáticas.
- **v0.2**: curva de tono, "Libro vs. calle", trazos, vacaciones, pronunciación en línea y mapa de sellos.
- **v0.3**: roleplay, HSKK, jerga y "Léelo en la calle".
- **v0.4**: cuentas y sincronización.

| Bloque | Fase 0: spec + plan | v0.1 HSK1 | v0.2 HSK2 | v0.3 HSK3 | v0.4 HSK4 |
|---|---|---|---|---|---|
| Spec, plan y tareas | 8–12 | 2 | 3 | 3 | 3 |
| Dominio (FSRS, ritmo, sesión, constancia) | — | 10–14 | 6–10 | 8–12 (regla del 95 %, roleplay) | 4–6 |
| UI y diseño (tokens, temas, pantallas) | — | 18–26 | 14–20 | 14–20 | 8–12 |
| Audio y tono | — | 4–6 (reproducir y grabar) | 14–24 (YIN, curva, puntuación) | 6–10 | 2 |
| Contenido y pipeline | 2 | 12–18 (pipeline + HSK1) | 8–12 | 14–22 | 20–30 |
| Actualizaciones (OTA, service worker, paquetes) | — | 5–8 | 6–10 (paquetes diferenciales) | 2 | 2 |
| Backend y cuentas | — | — | 4–6 (proxy de voz) | 6–10 (proxy de LLM) | 16–26 (Supabase, sincronización) |
| Pruebas y build Android | — | 8–12 | 6–10 | 6–10 | 8–12 |
| **Total Claude h** | **10–14** | **59–86** | **61–95** | **59–89** | **63–93** |
| **Ventanas de Pro** | **5–8** | **25–45** | **25–50** | **25–45** | **25–50** |
| **Tú h: revisión y pruebas** | **8–12** | **18–26** | **16–24** | **16–24** | **14–20** |
| **Tú h: contenido** (escuchar el audio, revisar al azar ~20 % de los ítems) | **1** | **5–8** | **5–8** | **10–15** | **18–28** |

Sobre la columna de contenido:
- Ítems estimados por nivel: ~400 en HSK1 (300 palabras + ~100 chunks), ~350 en HSK2, ~700 en HSK3 y ~1.250 en HSK4.
- Los números exactos dependen de resolver la contradicción del hallazgo A-03.
- **Generar** el contenido (borradores, ejemplos y audio) también gasta ventanas de Pro si lo hago yo. Ya está sumado en "Contenido y pipeline".
- La revisión por un **nativo real** no está incluida: es un riesgo aparte (sección 4).

**v1.0** (multiusuario, pagos, simulacro, tiendas, Rive): 150–250 Claude h. Rompe el costo cero, así que no la fecho.

---

## 3. Tres escenarios con fechas

Fórmula: **semanas = máx(mis ventanas ÷ ventanas por semana, tus horas ÷ 11)**, más la semana de fiestas.

| Escenario | Supuestos | Fase 0 lista | **Usas la v0.1 en tu teléfono** | v0.2 | v0.3 | **v0.4 (HSK 1–4 completo)** |
|---|---|---|---|---|---|---|
| **Optimista** | Rango bajo, 10 ventanas/semana, apruebas rápido, sin sorpresas técnicas. | 20-12-2026 | **domingo 24-01-2027** | 07-03-2027 | 25-04-2027 | **domingo 13-06-2027** |
| **Realista** | Rango medio, 8 ventanas/semana, 1–2 rondas de corrección por fase y algún problema de Android o audio. | 27-12-2026 | **domingo 21-02-2027** | 02-05-2027 | 18-07-2027 | **domingo 10-10-2027** |
| **Pesimista** | Rango alto, 6 ventanas/semana, semanas con poco tiempo tuyo y un problema serio (tono en Android, SQLite en web o calidad del contenido). | 10-01-2027 | **domingo 04-04-2027** | 25-07-2027 | 28-11-2027 | **domingo 26-03-2028** |

Importante:
- La **fecha de la v0.4 es cuando la app tiene todo el contenido de HSK 1–4**, no cuando tú dominas el HSK 4.
- Tú puedes estudiar HSK1 desde la v0.1, e irás avanzando mientras construyo los niveles siguientes. Con el ritmo Estándar (~10 ítems nuevos al día), el contenido de cada nivel llega antes de que lo necesites.

---

## 4. Los 5 riesgos que más pueden alargar los plazos

| # | Riesgo | Impacto | Cómo reducirlo |
|---|---|---|---|
| R1 | **Alcance de la v0.1 demasiado grande.** El prompt mete en la v0.1 curva de tono, mapa de sellos, diagnóstico, Skia, Lottie y guardián de cuota. | +4 a 8 semanas | Aplicar el recorte A-30. La curva de tono pasa a la v0.2, con una **prueba técnica de 1 día en la v0.1** para no llevarse sorpresas. |
| R2 | **Contenido**: volumen enorme (~2.700 ítems, cada uno con 3 ejemplos y audio), números contradictorios (A-03), sin revisor nativo y con el temario HSK por confirmar (A-05). | +1 a 4 meses en v0.3 y v0.4 | Fijar los números ya, generar por lotes pequeños con un esquema estricto y revisar al azar el 20 %. Buscar un revisor nativo, aunque sea un intercambio de idiomas gratuito. Empezar con **1 ejemplo por ítem** y subir a 3 después. |
| R3 | **Audio y tono en Android y en web**: latencia del micrófono, ruido, voces graves o agudas y permisos en el PWA de iPhone. | +2 a 6 semanas en v0.2 | Prueba técnica temprana con `expo-audio` (`useAudioStream`) en tu teléfono real. Plan B: grabar y comparar sin curva en vivo. |
| R4 | **Límites de Pro y tu tiempo**: semanas en que no llegas a 11 h, o en que la cuota semanal se agota. | +20–50 % del calendario | Tareas pequeñas de 1 ventana. CLAUDE.md corto. Agentes multiagente solo al cerrar versión. Modelo Sonnet para tareas mecánicas. Dejar las pruebas largas corriendo mientras no estás. |
| R5 | **Ruptura de "costo cero" o de cuentas externas**: Azure pide tarjeta, un plan gratuito cambia o se pierde la clave de firma del APK. | Bloqueos de días a semanas | Generar todo el audio en la v0.1 y guardarlo en el repositorio o el hosting. Guardar los límites en la configuración (RNF-04). **Respaldar la keystore de Android** en 2 lugares desde el primer build. Tener siempre una alternativa local. |
