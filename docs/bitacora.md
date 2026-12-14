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

| 2026-12-13 | La v0.1 sale con **todo HSK 1** (300 palabras + ~100 chunks ≈ 400 ítems). | Preferencia del usuario: tener el nivel completo desde el principio. | spec 001-mvp, RF-03.1. Fecha realista ≈ 21-02-2027. |
| 2026-12-13 | Sin revisor nativo por ahora: el contenido sale como `revisado-ia` con aviso visible. | No hay un nativo disponible; se mantiene el costo cero. | spec RF-03.2 y SC-007. |
| 2026-12-13 | **Pruebas según ISTQB** (CTFL v4.0) y **arquitectura limpia** como reglas del proyecto. Constitución 1.0.0 → 1.1.0 (XI ampliado, V ampliado, XIV nuevo, DoR/DoD y defectos). | Petición del usuario: actuar como QA senior y arquitecto. | Nuevos docs/estrategia-pruebas.md y docs/guia-arquitectura-y-codigo.md. |
| 2026-12-13 | Revisión de la spec como QA: nuevos RNF-11 a RNF-14, RF-18.1, SC-008, casos límite (medianoche, reloj atrasado, cierre durante guardado, letra al 200 %) e importación con versión de formato y límite de 20 MB. | Huecos de fiabilidad, seguridad, accesibilidad y trazabilidad. | spec 001-mvp. |
| 2026-12-13 | **Plan técnico 001-mvp (propuesta)**: Expo 58 con web de una sola página, SQLite en ambas plataformas, EAS con `fingerprint`, Cloudflare Pages, Jest + Playwright, zustand y pipeline ofou/HSK3.0 + pypinyin + MeloTTS o Kokoro. | Investigación verificada (research.md). | ADR 0001–0007, plan.md. |
| 2026-12-13 | Colores pendientes del design-system: border-strong #6F7C78 / #7D8A99, sello oscuro #D9584C (texto #1C2530), tono 1 claro #9C2257, tono 2 #64449A / #B9A2F0. | Cumplen el contraste calculado; distintos de 朱砂 y farol. | Pendiente de verlos en pantalla. |
| 2026-12-13 | **Fase 1 hecha.** Prueba técnica T003 en web (Chrome): SQLite funciona con COOP/COEP y el dato sobrevive a recargar; el permiso de micrófono negado se detecta bien. Pendiente del usuario: grabar y reproducir en Android (Expo Go), Firefox y Safari. Las rutas viven en `src/app/` (convención de Expo SDK 58), no en `app/`. No se activó el plugin de Expo que traía la plantilla (`.claude/settings.json`), por la regla de no activar plugins sin OK. `npm audit`: 3 avisos moderados dentro de las herramientas de Expo (solo en desarrollo); no se fuerza la corrección porque rompería el SDK. | Plan aprobado. | Si SQLite falla en Firefox o Safari, plan B del ADR 0002. |
| 2026-12-13 | **Fase 2 hecha** (T010–T024). Contenido: los archivos usan los campos en español del README del esquema y la app los traduce al modelo en inglés. pypinyin no basta (no aplica 3-3 en 老虎, ni neutros como 谢谢, y separa el erhua): se escribió un generador propio con reglas y `overrides.json`. Al comparar, aparecieron 2 errores en la semilla (c023b 美女 → méinǚ; c024 买单 → mǎidān), corregidos. La lista ofou/hsk coincide exactamente con el temario oficial (300/500/1000/2000). Tatoeba tiene 11.594 pares directos chino–español. Las pruebas de SQLite usan sql.js (SQLite real en memoria). Elegir ítems nuevos pasa de ContentRepository a un caso de uso. | Plan aprobado. | Fuentes reales en la Fase 12; muestra humana de pinyin pendiente. |
| 2026-12-14 | **Fase 3 hecha** (T025–T036, US1). Repaso con ts-fsrs 6.0.1 (licencia MIT), sin "fuzz" para que sea predecible. El avance real de la sesión es el número de respuestas guardadas: si la app se cierra entre guardar la respuesta y el avance, se corrige solo al volver. Una sesión sin terminar de ayer se retoma si se usó hace menos de 3 horas (caso medianoche); si no, se arma la de hoy. Migración 2 (no se toca la 1). En la web se desactivan las rutas asíncronas de Expo Router (`asyncRoutes: false`): con ellas, cada pantalla se descargaba al abrirla y la sesión fallaba sin red. Paquete de desarrollo desde la semilla (11 ítems de HSK 1, sin audio, con aviso). Tiempos estimados por actividad: repaso 20 s, nuevo 60 s, decirlo 45 s (se ajustarán con uso real). | Plan aprobado; prueba de sistema sin red. | La caché sin red completa (service worker) sigue en T071. Falta contenido real (Fase 4+). |
| 2026-12-14 | **Fase 4 hecha** (T037–T041, US2). Ficha con todo RF-03: pinyin de diccionario y "cómo se dice", etiquetas con texto, aviso de estado visible y explicado, "de libro", ejemplo y fuente/licencia. Con el pinyin oculto (modo nunca o desvanecido) hay un botón "Mostrar pinyin": ocultarlo es para practicar, no para impedir consultarlo. La regla del pinyin vive en curriculum y la usan sesión y ficha. La ficha recibe el audio como función, para que curriculum no dependa de speech (evita un ciclo). Desde la sesión se abre con "Ver ficha completa" una vez vista la respuesta. | Plan aprobado. | Los ejemplos y el audio reales llegan con el contenido. |
| 2026-12-14 | Prueba de grabación (T003): el usuario no oyó la grabación en el teléfono. Sin poder probar el micrófono aquí, la pantalla de prueba ahora reproduce primero un tono generado en la app (separa "no suena el altavoz" de "no se grabó"), muestra los segundos grabados y el estado del reproductor, y crea el reproductor al pulsar "escuchar" (antes se preparaba con el archivo aún abierto, causa conocida de silencio en Android). | Prueba del usuario. | Falta que el usuario repita la prueba y nos diga qué líneas salen. |
| 2026-12-14 | **Fase 5 hecha** (T042–T044, US3). Fecha estimada: solo cuenta los ítems nuevos que faltan, al ritmo elegido, estudiando los días mínimos por semana del estudiante, y hoy es el primer día. Totales acumulados según spec-input: HSK 1 ≈ 400, HSK 2 ≈ 720, HSK 3 ≈ 1.420, HSK 4 ≈ 2.700 (se cambiarán por el recuento real de los paquetes). Al cambiar de ritmo, la sesión de hoy se rehace solo si aún no se empezó (nunca se pierde lo hecho). `/ajustes` se crea ya, solo con el ritmo; se completa en T061. axe encontró que las opciones "radio" no anunciaban si estaban elegidas en la web: se añadió `aria-checked`. | Plan aprobado; prueba de sistema. | La fecha no descuenta el freno de los repasos: se dice en pantalla. |

## 2. Ideas y ajustes pendientes

Todo lo que surja al probar. Se asigna a una versión cuando se decide.

| Fecha | Idea o ajuste | Origen | Versión propuesta | Estado |
|---|---|---|---|---|
| 2026-12-13 | Buscar un revisor nativo (amigo o intercambio de idiomas gratuito) para ir pasando ítems a `verificado-nativo`. | Auditoría | cualquier versión | Idea abierta |
| 2026-12-13 | Crear los subagentes `linguista-nativo`, `revisor-diseno` y `revisor-arquitectura` (propuesta en auditoria/02). | Auditoría | v0.1 | Pregunta abierta |
| 2026-12-13 | ¿Reinstalar Spec Kit desde la versión estable 1.5.0 en lugar de la de desarrollo? | Instalación | — | Pendiente |

## 3. Referencias
- Auditoría completa: auditoria/01 a 05.
- Prompt original: PROMPT-MAESTRO.md (v3.0). Prompt vigente: PROMPT-MAESTRO-v3.1.md.
