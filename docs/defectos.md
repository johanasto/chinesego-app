# Registro de defectos — v0.1

Formato según docs/estrategia-pruebas.md §11. Estados: nuevo → en análisis → corregido →
confirmado → cerrado. "Confirmado" lo da el usuario en su teléfono (T084).

**Entorno de las pruebas de esta tabla:** web exportada (`npm run export:web`), Chromium
headless con la emulación de Pixel 7 (412 × 915), en tema claro y oscuro, rama `001-mvp`,
2026-12-15.

| ID | Título | Severidad | Prioridad | Req. | Estado |
|---|---|---|---|---|---|
| D-01 | Hoy decía "Versión de prueba: contenido de la semilla, sin audio todavía." | baja | alta | RF-03.1, RF-11.2 | corregido |
| D-02 | "Fin de sesión" celebraba una sesión no terminada | media | alta | RF-10, RF-11.1 | corregido |
| D-03 | Botón "Créditos y licencias" de 26 px de alto | media | alta | RNF-13 | corregido |
| D-04 | Créditos llamaba "frases" a las palabras | baja | media | RF-03.3 | corregido |
| D-05 | El botón "Prueba técnica (T003)" sale en Hoy | media | alta | Supuestos de la spec | corregido |
| D-06 | Los enlaces directos abren pantallas sin pasar la bienvenida | baja | baja | RF-01 | nuevo |
| D-07 | Pruebas e2e intermitentes al correr todas juntas | baja | media | RF-17c, RF-11 | corregido |

## Detalle

### D-01 — Texto de "versión de prueba" desactualizado
- **Pasos:** completar la bienvenida y mirar Hoy.
- **Esperado:** ningún aviso falso. La app ya usa HSK 1 con audio en 4 voces.
- **Obtenido:** "Versión de prueba: contenido de la semilla, sin audio todavía."
- **Corrección:** se quitó el texto (`src/app/index.tsx`).
- **Prueba:** `tests/e2e/us1-session.spec.ts` comprueba que ese texto no está.

### D-02 — "Fin de sesión" sin sesión terminada
- **Pasos:** completar la bienvenida, sin empezar la sesión, y abrir `/sesion/fin`, por
  ejemplo desde el historial o la barra de direcciones.
- **Esperado:** no se celebra nada y se vuelve a Hoy.
- **Obtenido:** "¡Sesión completada! 0 actividades hechas…". Además sonaba el aviso de
  sesión terminada y se pedía vibrar.
- **Corrección:** si la sesión de hoy no está completada, la pantalla vuelve a Hoy. El
  título solo aparece con el resumen ya cargado (`src/app/sesion/fin.tsx`).
- **Prueba:** `tests/e2e/us1-session.spec.ts`, en la prueba "sin terminar la sesión…".

### D-03 — Objetivo de toque pequeño en Ajustes
- **Pasos:** abrir Ajustes y medir el botón "Créditos y licencias".
- **Esperado:** al menos 48 × 48 px (RNF-13).
- **Obtenido:** 364 × 26 px. En la web, `Link asChild` reemplazaba el estilo del botón.
- **Corrección:** ahora es un `Button` que navega con `router.push`
  (`src/app/ajustes/index.tsx`).
- **Prueba:** `tests/e2e/a11y.spec.ts`, en la prueba "normal" (mide los objetivos de toque
  en las 8 pantallas). Antes fallaba y ahora pasa.

### D-04 — "Frases" en lugar de "ítems" en Créditos
- **Pasos:** abrir Créditos.
- **Esperado:** el recuento se refiere a ítems (palabras, chunks y ejemplos).
- **Obtenido:** "Temario HSK 2025… 300 frases", pero son palabras.
- **Corrección:** ahora dice "ítem" o "ítems" (`src/app/ajustes/creditos.tsx`).
- **Prueba:** `tests/e2e/us7-settings-pairwise.spec.ts`, en la prueba de créditos.

### D-05 — "Prueba técnica (T003)" en la app
- **Pasos:** abrir Hoy.
- **Esperado:** según los supuestos de la spec, la prueba de la curva de tono "no forma
  parte de la app publicada".
- **Obtenido:** un botón "Prueba técnica (T003)" abre `/spike`.
- **Decisión del usuario (2026-12-15):** quitar el botón.
- **Corrección:** se quitó el botón y se borró la pantalla `src/app/spike.tsx`. Su propio
  comentario decía que se borraría cuando la US5 tuviera el grabador real, y ya lo tiene.
  Lo que comprobaba (SQLite, altavoz y grabación) lo cubre ahora la app real, y en el
  teléfono lo cubre la lista de aceptación (T084, pasos 2 y 4).
- **Prueba:** `tests/e2e/us1-session.spec.ts` comprueba que Hoy no tiene el botón.

### D-06 — Enlaces directos sin bienvenida
- **Pasos:** en un navegador limpio, abrir `/sesion`, `/progreso`, `/ajustes` o
  `/item/w146` directamente.
- **Esperado:** la primera vez se pasa por la bienvenida (RF-01).
- **Obtenido:** la pantalla abre con los valores por defecto (Estándar, sin plan). Al
  volver a `/` aparece la bienvenida y no se pierde nada.
- **Impacto:** bajo. La app instalada siempre abre en `/`, y en Android no hay barra de
  direcciones. Queda abierto. Si se corrige, la solución es una guarda en `_layout.tsx`.

### D-07 — Pruebas intermitentes
- **Pasos:** `npm run test:e2e` completo, con las pruebas en paralelo.
- **Obtenido:** fallos que no se repiten al correr cada prueba sola:
  - "sin conexión" (US9) veía "Nueva versión lista" en lugar de "Al día.";
  - un caso de ajustes por pares (US7) pasó de 30 s, cuando solo tarda unos 6 s.
- **Causa:**
  1. La prueba "versión nueva" cambia `dist/sw.js`, que comparten todas las pruebas: si
     corría a la vez, las demás veían una versión nueva.
  2. Cada contexto del navegador precarga unos 30 MB de audio en el service worker. Con
     todas las pruebas a la vez, alguna pasaba de los 30 s.
- **Corrección:**
  1. "versión nueva" está ahora en `tests/e2e/us9-nueva-version.spec.ts` y corre sola, en
     su propio proyecto de `playwright.config.ts` (`chromium-actualizacion`), después de
     las demás.
  2. El tiempo máximo por prueba pasa a 60 s.
- **Prueba:** dos pasadas completas seguidas, con 65 de 65 pruebas en verde.
