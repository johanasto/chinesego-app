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
| D-05 | El botón "Prueba técnica (T003)" sale en Hoy | media | alta | Supuestos de la spec | nuevo: decide el usuario |
| D-06 | Los enlaces directos abren pantallas sin pasar la bienvenida | baja | baja | RF-01 | nuevo |
| D-07 | La prueba e2e "sin conexión" de US9 falló una vez con carga | baja | media | RF-17c | en análisis |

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
- **[NECESITA CLARIFICACIÓN]:** el usuario todavía necesita esa pantalla para hacer la
  prueba de un día en su teléfono. Opciones:
  - (a) quitar el botón antes de publicar y dejar la pantalla solo en la build de
    desarrollo;
  - (b) dejarlo hasta hacer la prueba y quitarlo después.

  No se cambia sin el OK del usuario.

### D-06 — Enlaces directos sin bienvenida
- **Pasos:** en un navegador limpio, abrir `/sesion`, `/progreso`, `/ajustes` o
  `/item/w146` directamente.
- **Esperado:** la primera vez se pasa por la bienvenida (RF-01).
- **Obtenido:** la pantalla abre con los valores por defecto (Estándar, sin plan). Al
  volver a `/` aparece la bienvenida y no se pierde nada.
- **Impacto:** bajo. La app instalada siempre abre en `/`, y en Android no hay barra de
  direcciones. Queda abierto. Si se corrige, la solución es una guarda en `_layout.tsx`.

### D-07 — Prueba intermitente
- **Pasos:** `npm run test:e2e` completo, con las 64 pruebas en paralelo.
- **Obtenido:** "sin conexión: la app abre y se puede estudiar" falló 1 vez en 4 pasadas
  completas. Sola pasó 6 de 6 veces.
- **Análisis:** la falla sale con carga alta. Es un fallo de la prueba, no del producto,
  y se vigila. Si se repite, se le dará más tiempo de espera al registro del service
  worker.
