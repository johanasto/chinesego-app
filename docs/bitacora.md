# Bitácora de refinamiento

El prompt maestro queda congelado en la **v3.1**. Desde aquí, lo que cambia
es la spec (specs/) y esta bitácora. Si algo de aquí contradice la spec,
manda lo más reciente y se actualiza la spec.

## 1. Decisiones

Formato: fecha · decisión · por qué · qué cambia.

| Fecha | Decisión | Por qué | Qué cambia |
|---|---|---|---|
| 2026-12-13 | Audio con TTS **local y gratuito** (MeloTTS, MIT), generado una vez en el PC. Sin Azure. | El plan gratuito de Azure (F0) no da derechos sobre el audio, y la cuenta pide tarjeta. El usuario prefiere costo cero estricto. | plan-input (TTS). La app avisa de que la voz es sintética. |
| 2026-12-13 | Usar **Spec Kit** (instalado: specify-cli 1.5.1.dev0, uv 0.13.15, PowerShell 7.7.1). | Comandos oficiales de Spec-Driven Development. | PASO 1: `specify init --here --integration claude --script ps`. |
| 2026-12-13 | La **curva de tono en vivo pasa a la v0.2**. En la v0.1: grabarse y escucharse + una prueba técnica de 1 día en el teléfono. | Tener la app en el teléfono 1–2 meses antes. | Hoja de ruta, RF-07. |
| 2026-12-13 | **Sonido y vibración** definidos: 4 sonidos cortos, silencio al grabar, vibración en Android, interruptores separados. | Petición del usuario: la interacción no estaba definida. | design-system, RF-11, RNF-09, P12. |
| 2026-12-13 | **Empezar a construir ya** y refinar sobre la marcha, con esta bitácora. | Los problemas importantes solo aparecen probando en el teléfono. | Se ejecuta el PASO 0 de la v3.1. |
| 2026-12-13 | Licencias: orden desde el día uno (fuente y licencia por ítem, CEDICT aparte, Arphic incluido, fuentes renombradas, pantalla de créditos). Revisión legal antes de cobrar. | Es barato hacerlo ahora y caro después. | P6, P12. |

## 2. Ideas y ajustes pendientes

Todo lo que surja al probar. Se asigna a una versión cuando se decide.

| Fecha | Idea o ajuste | Origen | Versión propuesta | Estado |
|---|---|---|---|---|
| 2026-12-13 | ¿Hay un revisor nativo disponible ~30 min/semana? Si no, el contenido queda `revisado-ia` con aviso. | Auditoría | — | Pregunta abierta |
| 2026-12-13 | Crear los subagentes `linguista-nativo`, `revisor-diseno` y `revisor-arquitectura` (propuesta en auditoria/02). | Auditoría | v0.1 | Pregunta abierta |
| 2026-12-13 | ¿Reinstalar Spec Kit desde la versión estable 1.5.0 en lugar de la de desarrollo? | Instalación | — | Pendiente |

## 3. Referencias
- Auditoría completa: auditoria/01 a 05.
- Prompt original: PROMPT-MAESTRO.md (v3.0). Prompt vigente: PROMPT-MAESTRO-v3.1.md.
