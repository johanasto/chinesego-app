# Prueba exploratoria guiada — v0.1 (T083)

Según docs/estrategia-pruebas.md §6 (pruebas exploratorias por sesiones) y SC-005
(revisión con capturas de cada pantalla en claro y oscuro). T083 pide 2 sesiones de 45 min:

| Sesión | Quién | Dónde | Estado |
|---|---|---|---|
| 1 | Claude | Web exportada, Chromium con emulación de Pixel 7, claro y oscuro | hecha, 2026-12-15 |
| 2 | El usuario | Su teléfono Android (APK) y la web en su PC | pendiente: va junto con T084 |

## Sesión 1 — "Romper el recorrido diario"

**Objetivo (carta):** recorrer las 8 pantallas en ambos temas y buscar fallos fuera del
camino feliz: enlaces directos, botón Atrás, doble toque, pantalla estrecha, teclado y audio.

**Cómo:** scripts de Playwright que hacen y miran cada paso, con capturas. Las capturas
de las 8 pantallas en claro y oscuro están en `docs/capturas-v0.1/`, como evidencia de
SC-005.

### Qué se probó y qué pasó (HECHO)

| # | Prueba | Resultado |
|---|---|---|
| 1 | Bienvenida → Hoy → sesión completa (14 actividades: elegir el significado y decirlo en voz alta) → fin → ficha → progreso → ajustes → créditos, en claro y oscuro | Sin errores de consola. Se ve bien en ambos temas. Encontró **D-01** y **D-05** |
| 2 | Abrir `/sesion`, `/sesion/fin`, `/progreso`, `/ajustes` e `/item/w146` sin haber pasado la bienvenida | Abren con los valores por defecto: **D-06**. `/sesion/fin` celebraba una sesión vacía: **D-02** |
| 3 | `/sesion/fin` tras la bienvenida, sin haber estudiado | "¡Sesión completada! 0 actividades": **D-02** |
| 4 | Botón Atrás a mitad de sesión y luego Adelante | Atrás va a Hoy y dice "Vas por 1 de 14". Adelante retoma en "2 de 14". Bien |
| 5 | Doble clic en una opción y en "Continuar" | Avanza una sola actividad (de 2 a 3). Bien |
| 6 | "Escuchar" en la sesión | Pide `audio/kokoro-zf001/…opus`, la voz por defecto. Bien |
| 7 | Pantalla de 320 px de ancho (sesión, ajustes, progreso) | Nada cortado ni desbordado. El mapa de calor cabe |
| 8 | Solo teclado en la bienvenida (Tab, Mayús+Tab, Intro) | El orden es lógico y con Intro se avanza al paso 2. El anillo de foco es el del navegador, de 1 px: se ve, pero es fino (observación O-03) |
| 9 | Créditos: recuentos y licencias | Las 4 voces con su licencia. Llamaba "frases" a las palabras: **D-04** |
| 10 | Medir los objetivos de toque (lo hizo T079) | "Créditos y licencias" medía 26 px: **D-03** |

### Defectos
Hay 7, registrados en `docs/defectos.md`:
- **Corregidos (4):** D-01, D-02, D-03 y D-04. Cada corrección lleva su prueba.
- **Abiertos (3):** D-05, D-06 y D-07.
  - D-05 espera la decisión del usuario.
  - D-06 es de severidad baja.
  - D-07 es una prueba intermitente.
- **Críticos o altos abiertos:** ninguno.

### Observaciones (OPINIÓN, no son defectos)
- **O-01.** En "Escucha y elige qué significa" se ven el hanzi y el pinyin junto al
  botón "Escuchar". Es lo previsto con el pinyin en "Siempre"
  (`ExercisePanel.tsx`), pero convierte el ejercicio de oído en uno de lectura.
  Propuesta para más adelante: ocultarlos hasta responder cuando el ítem tiene audio,
  aunque el pinyin esté en "Siempre". Lo decide el usuario.
- **O-02.** El primer día, Hoy dice "unos 13 min" con el ritmo Estándar (20–30 min),
  porque todavía no hay repasos. Cumple RF-06.1, que solo limita por arriba. SC-001 se
  medirá en el teléfono con días que ya tengan repasos.
- **O-03.** El foco del teclado usa el anillo del navegador, de 1 px. Se ve, pero un
  anillo propio del design-system, de 2 px y con el color de acento, sería más claro.
- **O-04.** Progreso dice "reconoces de oído 0 de 408": cuenta las 300 palabras más los
  108 chunks. Puede extrañar a quien espera 300.
- **O-05.** El nombre visible sigue siendo "Mandarín de Calle". El cambio a "ChineseGo"
  espera el OK del usuario.

### Lo que esta sesión NO cubre
Queda para la sesión 2 y T084:
- el teléfono real: micrófono, notificaciones, letra del sistema al 200 %, velocidad;
- Firefox y Safari;
- el lector de pantalla real (TalkBack);
- volver tras varios días sin estudiar con el reloj real;
- escuchar la calidad de las 4 voces.

## Sesión 2 — propuesta para el usuario (45 min, en su teléfono)
**Objetivo (carta):** "Un día normal de estudio, con el teléfono en modo avión".
1. Instalar el APK. Activar el modo avión. Hacer la bienvenida y una sesión completa.
2. En Ajustes, escuchar las 4 voces y elegir la que más te guste.
3. Grabarte en 3 actividades y comparar con el modelo.
4. Subir la letra del sistema al máximo y revisar Hoy, la sesión y Ajustes.
5. Anotar todo lo raro: qué hiciste, qué esperabas y qué pasó. Lo paso a
   `docs/defectos.md`.
