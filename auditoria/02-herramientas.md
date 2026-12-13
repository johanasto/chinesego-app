# 02 · Herramientas: agentes, skills y plugins

Fecha: 13-12-2026. **No instalé ni activé nada.** Todo lo de este documento es inventario o propuesta.

Cómo leer este documento:
- **HECHO VERIFICADO**: lo comprobé en tu equipo o en la página indicada.
- **OPINIÓN**: es mi juicio.
- **NO VERIFICADO**: no lo pude comprobar.

---

## 1. Inventario: lo que YA tienes

### 1.1 Comprobado en tu equipo (HECHO VERIFICADO)

| Lugar | Qué hay |
|---|---|
| `~/.claude/skills/` | **No existe.** No tienes skills locales propias. |
| `~/.claude/agents/` | **No existe.** No tienes agentes propios. |
| `~/.claude/commands/` | **No existe.** |
| `.claude/` dentro del proyecto | **No existe.** La carpeta solo tiene `PROMPT-MAESTRO.md` y `auditoria/`. |
| Servidores MCP en `~/.claude.json` | **Ninguno** configurado a mano. |
| `~/.claude/settings.json` | No existe: usas la configuración por defecto. |

### 1.2 Plugins y skills activados en tu cuenta de claude.ai (HECHO VERIFICADO con la herramienta de la app)

| Plugin | Qué trae | ¿Sirve para este proyecto? |
|---|---|---|
| **learn** | La skill `learn:learn`: programación en pareja que explica cada línea. | Sí. El prompt ya la menciona. |
| **frontend-design** | La skill `frontend-design`: dirección estética de interfaces. | Sí. El prompt ya la menciona. |
| **code-review** | `/code-review` de PR con varios agentes. | Sí, al cerrar cada versión. |
| **design** | Skills `accessibility-review`, `design-critique`, `design-system`, `ux-copy`, `design-handoff`, `user-research` y `research-synthesis`. También conectores MCP: Figma, Slack, Notion, Linear, Intercom y Atlassian, que **piden autorización**, y Asana, que **falló al conectar**. | Las skills sí (accesibilidad, crítica, sistema de diseño, textos de interfaz). Los conectores, no: no los necesitas. |

Otras skills de tu cuenta que no aplican a este proyecto: docs, xlsx, pptx, pdf, docx, deep-research, skill-creator y registro-sic-cotizaciones.

### 1.3 Comandos y herramientas que trae Claude Code en esta app (HECHO VERIFICADO, aparecen en esta sesión)

- `/code-review`: revisión de código con niveles (low → max; `ultra` es en la nube).
- `/security-review`: revisa la seguridad de los cambios pendientes.
- `/simplify`: limpia y simplifica el código cambiado.
- `/init`: genera un CLAUDE.md.
- `run`: lanza la app para verla funcionando.
- **Navegador integrado** (panel Browser): sirve para abrir la versión web de la app y **tomar capturas en modo claro y oscuro** (puede emular `prefers-color-scheme`). **Esto cubre buena parte de lo que harías con Playwright, sin instalar nada.**
- Claude in Chrome y control del escritorio (computer-use): disponibles, pero no hacen falta.

### 1.4 Lo que NO pude comprobar

- Los diálogos `/plugin`, `/agents` y `/mcp` **no existen en esta app de escritorio** (solo en la terminal `claude`), así que no pude abrirlos. Revisé en su lugar los archivos de configuración y la lista de la cuenta.
- Plugins instalados por terminal en otra máquina o en otra cuenta.

---

## 2. Candidatos encontrados en la web

Columnas: **Autor** (oficial / comunidad) · **Última actualización** · **Permisos y riesgos** · **Costo** · **Recomendación** (con mi confianza, OPINIÓN).

Costo de uso, para todos los candidatos: todo lo que usa Claude consume tu cuota del plan Pro. **Claude y Claude Code comparten los mismos límites** (https://support.claude.com/en/articles/8325606-what-is-the-pro-plan). Los plugins que lanzan varios agentes gastan la ventana de 5 horas mucho más rápido.

### 2.1 Oficiales de Anthropic (marketplace `claude-plugins-official`, https://github.com/anthropics/claude-plugins-official, último cambio 11-12-2026)

Aviso del propio repositorio: Anthropic no controla los MCP ni el software que incluyen los plugins de terceros listados allí.

| Candidato | Qué hace | Autor | Última act. | Permisos y riesgos | Costo | Recomendación |
|---|---|---|---|---|---|---|
| **frontend-design** | Guía de diseño visual intencional. | Anthropic | 26-10-2026 | Bajo: solo instrucciones, sin hooks ni MCP. | Gratis | **Ya instalado. Usar en cada pantalla (95 %).** |
| **code-review** | Revisa PR con 4 agentes y solo reporta hallazgos con puntaje ≥ 80. | Anthropic | 26-10-2026 (v1.0.1) | Necesita `gh` (GitHub CLI) con sesión iniciada. Solo comenta en GitHub si usas `--comment`. | Alto en cuota (multiagente) | **Ya instalado. Usar solo al cerrar versión (85 %).** Mientras no haya GitHub, usa el `/code-review` integrado sobre el diff local. |
| **pr-review-toolkit** | Agentes para revisar comentarios, pruebas, manejo de errores, tipos y simplicidad. | Anthropic | 26-10-2026 | Agentes que sobre todo leen. | Alto en cuota | Más adelante (50 %): se solapa con code-review. |
| **security-guidance** | Avisos por patrones al editar, revisión del diff con un LLM al final de cada turno y revisión al hacer commit. | Anthropic | 11-12-2026 (v2.0.25) | **Hooks que ejecutan comandos de shell. Instala el Agent SDK con pip la primera vez.** Lanza subprocesos de Claude. | **Muy alto**: usa Opus por defecto en cada turno | **Descartar por ahora (75 %).** En Pro se come la cuota. Mejor `/security-review` manual al cerrar versión. |
| **feature-dev** | Flujo guiado con agentes explorador, arquitecto y revisor. | Anthropic | 26-10-2026 | Normales. | Alto | Descartar (70 %): se superpone con Spec-Driven y Spec Kit. |
| **learning-output-style** / **explanatory-output-style** | Estilo de respuesta que pide al usuario escribir partes del código, o que añade notas explicativas. | Anthropic | 26-10-2026 | Hook al iniciar la sesión. | Medio: su README avisa del costo extra | Descartar (70 %): ya tienes `learn`, y tú quieres que yo escriba el código. |
| **commit-commands** | `/commit`, `/commit-push-pr` y otros. | Anthropic | 26-10-2026 | Ejecuta git y gh; puede hacer push y borrar ramas. | Bajo | Más adelante (40 %): no es necesario. |
| **hookify** | Crea reglas de hooks (avisar o bloquear) escritas en markdown. | Anthropic | 26-10-2026 | Scripts de Python en cada uso de herramienta. | Bajo | Más adelante (55 %). Sirve para bloquear colores hex sueltos fuera de los tokens, pero un test de lint hace lo mismo sin riesgo. |
| **webapp-testing** (skill de `anthropics/skills`) | Scripts de Playwright en Python para probar la web local, con capturas. | Anthropic | 20-04-2026 | Ejecuta Python y arranca servidores locales. Necesita Python, Playwright y Chromium. | Gratis | Más adelante (60 %): el navegador integrado ya cubre las capturas en ambos temas. |

### 2.2 Oficiales de otras empresas

| Candidato | Qué hace | Autor | Última act. | Permisos y riesgos | Costo | Recomendación |
|---|---|---|---|---|---|---|
| **expo** (plugin `expo@claude-plugins-official`, repositorio https://github.com/expo/skills) | 24 skills de Expo: Router, UI nativa, actualizar el SDK, EAS Build/Update/Hosting. Incluye la configuración del MCP de Expo. | **Expo (oficial)**, licencia MIT | 11-12-2026 | Las skills de servicios EAS empujan a usar servicios en la nube. Revisar cada skill. | Skills gratis. Algunos servicios EAS son de pago si te pasas del plan gratuito. | **Instalar al empezar el plan técnico (80 %).** Es la fuente más fiable y actual sobre Expo. |
| **Expo MCP** (https://docs.expo.dev/eas/ai/mcp/) | Remoto: buscar en la documentación. Local (SDK 54 o superior): capturas, tocar elementos, logs y mapa de rutas. | Expo (oficial) | 09-12-2026 | Pide iniciar sesión (OAuth) con una cuenta de Expo. **La búsqueda en la documentación requiere un plan de pago de Expo.** | Parte de pago | Más adelante (45 %): solo las funciones locales, en la v0.2. |
| **Playwright MCP** (https://github.com/microsoft/playwright-mcp) | Controla un navegador real para pruebas y capturas. | **Microsoft (oficial)**, Apache-2.0 | v0.0.87, 10-12-2026 | El plugin usa `npx @playwright/mcp@latest`, así que **baja código nuevo cada vez**. Hay que fijar la versión. | Gratis | Más adelante (55 %), con versión fija, si el navegador integrado se queda corto (por ejemplo, para pruebas automáticas repetibles). Para pruebas automáticas en el código conviene más `@playwright/test` como dependencia de desarrollo. |
| **Axe MCP Server** (https://www.deque.com/blog/axe-mcp-server-now-has-a-free-plan/) | Auditoría de accesibilidad con axe-core, incluido el contraste. | **Deque (oficial)** | Plan gratuito anunciado el 16-11-2026 | Necesita una cuenta de Deque y una clave. | Plan gratuito | Más adelante (50 %). Para el contraste ya basta un test propio (ver la Tarea A, hallazgo A-21). Además, `axe-core` como dependencia de desarrollo es gratis y no necesita cuenta. |
| **Spec Kit** (https://github.com/github/spec-kit) | Spec-Driven Development: constitución → especificación → plan → tareas → implementación. | **GitHub (oficial)**, MIT | **v1.5.0, 09-12-2026** | Se instala con `uv tool install specify-cli` (Python 3.11+). **Los comandos cambiaron a `/speckit-constitution`, `/speckit-specify`… con guion, ya no con punto.** **PowerShell 5.1 (el que tienes) está en desuso y la próxima versión pedirá PowerShell 7.** | Gratis | **Instalar antes del PASO 1 (70 %)**, si aceptas instalar Python, uv y PowerShell 7. Si no, el plan B del prompt (crear los artefactos a mano en `specs/001-mvp/`) funciona igual de bien para una sola persona. |
| **callstackincubator/agent-skills** (https://github.com/callstackincubator/agent-skills) | Buenas prácticas de rendimiento en React Native: FPS, arranque y tamaño. | Callstack (empresa del ecosistema; no es oficial de Meta ni de Expo), MIT | 08-10-2026 | Solo instrucciones, pero **no revisé su código**. | Gratis | Más adelante (40 %), tras leer su SKILL.md, cuando midamos el rendimiento. |

### 2.3 Comunidad (no revisé su código, así que NO los recomiendo todavía)

| Candidato | Qué hace | Autor | Última act. | Riesgos | Recomendación |
|---|---|---|---|---|---|
| **obra/superpowers** | Flujos de lluvia de ideas, TDD, depuración y desarrollo con subagentes. | Jesse Vincent (comunidad), MIT | 12-12-2026 | Repositorio de terceros que puede cambiar en cualquier momento. Flujos que gastan muchos tokens. | **Descartar (70 %).** Choca con tu Spec-Driven y gasta la cuota de Pro. |
| **wshobson/agents** | Catálogo enorme de agentes, skills y comandos. | Seth Hobson (comunidad), MIT | 12-12-2026 | Mucho volumen: llena el contexto y puede traer hooks o MCP. | **Descartar (75 %).** Mejor tres agentes propios pequeños (sección 3). |
| **a11y-mcp-server** (npm) | Accesibilidad con axe y Puppeteer. | Comunidad; dice no ser oficial | — | Paquete de npm sin revisar. | **Descartar (70 %).** Usa axe-core directamente. |

---

## 3. Subagentes propios propuestos (SOLO propuesta, no creados)

Se guardarían en `.claude/agents/` dentro del proyecto. Son archivos de texto con instrucciones, sin costo extra salvo la cuota de Pro cuando se usan.

### 3.1 `linguista-nativo`
- **Propósito**: revisar el contenido chino (chunks, ejemplos, notas de uso). Revisa:
  - el pinyin, tanto el de diccionario como el hablado con cambios de tono
  - el registro y la región
  - la vigencia de la jerga
  - si la traducción "natural" y la "literal" son honestas
  - si el equivalente "de libro" de verdad es equivalente

  Marca cada ítem como `ok` / `corregir` / `duda-nativo`. **Nunca lo marca como `verificado-nativo`**: ese estado solo lo pone una persona nativa real.
- **Herramientas permitidas**: Read, Grep, Glob. Escribir solo en `content/review/` (informes), nunca en `content/seed/`.
- **Cuándo se invoca**: al crear o cambiar archivos en `content/`, y antes de publicar un paquete de contenido.

### 3.2 `revisor-diseno`
- **Propósito**: comprobar que cada pantalla:
  - usa solo tokens del design-system
  - pasa el contraste (4,5:1 en texto y 3:1 en gráficos)
  - funciona en **claro y oscuro**
  - respeta "reducir movimiento"
  - no muestra el tono solo con color
  - no usa nada de la lista de "Prohibido"

  Abre la web en el navegador integrado y toma capturas en ambos temas.
- **Herramientas permitidas**: Read, Grep, Glob, las herramientas del navegador integrado y las skills `frontend-design`, `design:accessibility-review` y `design:design-critique`. No edita código: entrega una lista de hallazgos.
- **Cuándo se invoca**: al terminar cada pantalla, antes de marcar su tarea como hecha.

### 3.3 `revisor-arquitectura`
- **Propósito**: vigilar la arquitectura hexagonal y la regla "local-first":
  - que el dominio no importe React, Expo ni SQLite
  - que cada proveedor esté detrás de su puerto
  - que no haya secretos en el cliente
  - que ningún flujo de estudio dependa de la red
  - que todo dato del alumno lleve `learner_id`
  - que no entren dependencias de pago

  También verifica que cada tarea cite su RF/RNF y su prueba.
- **Herramientas permitidas**: Read, Grep, Glob y Bash **solo para** `npm test`, `npx tsc --noEmit` y `npx depcruise`. No edita.
- **Cuándo se invoca**: al cerrar el plan técnico y al cerrar cada versión, antes de `/code-review`.

### 3.4 (Opcional) `guardian-costos`
- **Propósito**: antes de añadir una dependencia o un servicio, revisa su licencia y su plan gratuito actual, y lo anota en `docs/costos-y-licencias.md`.
- **Herramientas permitidas**: Read, WebSearch y WebFetch. Escribir solo en ese archivo.
- **Cuándo se invoca**: cada vez que el plan proponga una dependencia nueva.

---

## 4. Decisión final

### Instalar ahora (antes del PASO 1)
| Qué | Motivo |
|---|---|
| Nada nuevo. Ya tienes **learn**, **frontend-design**, **code-review** y **design**. | Cubren lo que pide el prompt en las fases de especificación. Instalar más ahora solo gasta contexto y cuota. |
| Crear los 3 subagentes propios (3.1–3.3), **si me das el OK**. | Son pequeños, a medida y sin riesgo de terceros. |

### Instalar más adelante
| Qué | Cuándo | Motivo |
|---|---|---|
| **Spec Kit v1.5** + Python 3.11 + uv + **PowerShell 7** | Antes del PASO 1, si quieres usar los comandos oficiales | Hay que corregir los nombres de comandos del prompt. Si prefieres no instalar nada, usa el plan B a mano. |
| **expo** (plugin oficial de Expo) | Al empezar el plan técnico | Información actual de Expo SDK 58 y de EAS. |
| `@playwright/test` y `axe-core` como dependencias de desarrollo del proyecto | v0.1, en la fase de pruebas | Capturas automáticas en ambos temas y accesibilidad, gratis y fijadas en `package.json`. |
| Playwright MCP con versión fija | Solo si el navegador integrado no alcanza | Evita bajar código nuevo en cada ejecución. |
| Expo MCP local | v0.2 | Para capturas y logs en el emulador; la parte remota es de pago. |
| callstack agent-skills | v0.2, tras revisar su código | Rendimiento en Android de gama media. |

### Descartar
| Qué | Motivo |
|---|---|
| security-guidance | Hooks en cada turno con Opus: agotaría tu cuota de Pro. Usa `/security-review` a mano. |
| feature-dev, superpowers, wshobson/agents | Se superponen con Spec-Driven y gastan muchos tokens. Los de comunidad no están revisados. |
| learning/explanatory-output-style | Ya tienes `learn`. |
| Conectores del plugin design (Slack, Notion, Linear, etc.) | No aplican. Si puedes, desactívalos para ahorrar contexto. |
| a11y-mcp-server | Paquete de comunidad no revisado. axe-core hace lo mismo. |
