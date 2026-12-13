# 01 · Crítica de PROMPT-MAESTRO.md (v3.0)

Fecha: 13-12-2026. Revisé el archivo de 348 líneas guardado en esta carpeta.

Cómo leer este informe:
- **HECHO** = verificado, con su URL.
- **OPINIÓN** = mi juicio.
- **CÁLCULO** = lo calculé yo y se puede repetir.

Severidad:
- **crítica**: bloquea el proyecto o rompe un principio.
- **alta**: causará retrabajo serio.
- **media**: conviene corregirla antes del plan.
- **baja**: detalle.

---

## Resumen en 6 líneas

1. **Costo cero en riesgo.** Según los términos de Microsoft, el derecho a usar el audio de Azure TTS se da solo a los clientes del plan de pago (A-09).
2. **Los números del contenido se contradicen.** Las proporciones dan ~2.200 chunks y la visión dice ~700 (A-03).
3. **La v0.1 es demasiado grande** para una persona sola. Propongo un recorte (A-30).
4. **Spec Kit cambió.** Los comandos ahora llevan guion y pedirá PowerShell 7 (A-08).
5. **El contenido semilla tiene 2 errores de significado** (然后 → 以后 y la traducción literal de 不好意思) y un pinyin con reglas inconsistentes (A-14, sección 6).
6. **Recortar fuentes LXGW y Noto obliga a renombrarlas** por su licencia (A-38).

---

## 1. Contradicciones entre constitución, spec, plan y design-system

| ID | Hallazgo | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|
| A-01 | P3 dice que **todo** el estudio funciona sin conexión y sin backend. Pero RF-07b (pronunciación en línea) y RF-08 (roleplay con LLM) necesitan internet y un proxy serverless. | alta | P3, RF-07, RF-08 y la línea "Backend mínimo" del plan. | Reescribir P3: "El **núcleo** del estudio (repaso, audio, curva de tono, diálogos guionados) funciona sin conexión. Las funciones en línea son extras que se degradan con un mensaje claro". RF-08 necesita un modo sin conexión con diálogos guionados. |
| A-02 | P13 y "Prohibido" dicen que el contenido de estudio usa formas estándar y sin caligrafía cursiva. Pero el design-system pone **el chunk protagonista** en pincel Ma Shan Zheng, y RF-13 usa Long Cang (escritura a mano corrida) para el "menú escrito a mano". | alta | P13, design-system (sección "Libro / Calle" y Tipografía) y la lista "Prohibido". | Que el chunk de estudio **siempre** se vea en LXGW WenKai o Noto, y que el pincel sea solo un **titular decorativo** junto a la forma estándar. Declarar RF-13 como **excepción explícita** (leer letra de calle es el objetivo de ese ejercicio). |
| A-03 | **Números de contenido incompatibles.** Con las proporciones estándar/coloquial por nivel (75/25 … 40/60) y 300/200/500/1.000 palabras nuevas por nivel, salen **~2.200 ítems coloquiales**, no ~700. Los ritmos (9 meses a 10 ítems al día ≈ 2.700 ítems) sí cuadran con 2.000 + 700. | **crítica** | CÁLCULO: HSK1 300 → 100 coloquiales; HSK2 200 → ~108; HSK3 500 → 500; HSK4 1.000 → 1.500. Total ≈ 2.208. | Definir que las proporciones se refieren al **tiempo de práctica o a la exposición en la sesión**, no al número de ítems. Fijar los totales: **2.000 palabras + 700 chunks = 2.700 ítems**, con chunks por nivel ≈ 100 / 120 / 200 / 280. |
| A-04 | La hoja de ruta pone las **actualizaciones OTA en la v0.2**, pero tú usarás la v0.1 en tu teléfono. Sin OTA, cada corrección exige reinstalar el APK. | alta | Hoja de ruta y RF-17. HECHO: toda app con `expo-updates` puede recibir actualizaciones (https://docs.expo.dev/eas-update/introduction/). | Pasar `expo-updates` y el service worker básico a la **v0.1**. Los paquetes de contenido diferenciales se quedan en la v0.2. |
| A-05 | El temario HSK 3.0 citado **es correcto**: publicado en 2025-11, aplicado desde 2026-07, con **300 / 500 / 1.000 / 2.000** palabras acumuladas. En cambio, "difiere ~40 %" de GF0025-2021 es impreciso: en HSK1–3 la norma GF tiene 500 / 1.272 / 2.245. Además, el temario **no declara licencia** para reutilizar la lista. | media | HECHO: PDF oficial del 中外语言交流合作中心: https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf · norma GF: https://iec.gdut.edu.cn/info/1161/1973.htm | Citar el temario con su título exacto 《HSK考试大纲》(2025-11, vigente 2026-07). Quitar el "~40 %". Guardar solo hechos (palabra, pinyin, nivel) con atribución, sin copiar ejemplos ni textos del PDF (ver A-39). |
| A-06 | La hoja de ruta deja la **jerga para la v0.3**, pero la semilla trae jerga de internet en nivel 2 (c020 666) y nivel 3 (c019 绝了), y la spec dice "activada por defecto". | media | Hoja de ruta y chunks c019 y c020. | Decidir: o la jerga entra con su nivel (y el interruptor existe desde la v0.1), o c020 pasa al nivel 3. |
| A-07 | **Colores que se confunden.** El tono 2 usa el mismo color que "farol (texto)", que marca las etiquetas "más natural". El tono 1 usa el mismo rojo que los sellos (朱砂). | media | Tablas de Tokens y Tonos: #7E5605 y #E0B45A repetidos; #B5352B repetido. | Dar al tono 2 un color propio. Prohibir reutilizar los colores de tono en otros roles. |
| A-08 | **Spec Kit cambió.** Los comandos `/speckit.constitution`, etc., ahora se llaman `/speckit-constitution`, etc. (con guion). La versión actual es la v1.5.0 (09-12-2026). La próxima versión **pedirá PowerShell 7**, y tu equipo tiene PowerShell 5.1. | alta | HECHO: https://github.com/github/spec-kit | Usar los nombres con guion y pedir que se compruebe con `specify --help`. Dejar el plan B (artefactos a mano en `specs/001-mvp/`) como opción por defecto si no instalas Python, uv y PowerShell 7. |
| A-09 | **Azure F0 no sirve para "costo cero"** con audio guardado y distribuido. Los términos dan derecho a usar el audio de las voces neurales (incluso comercialmente) **solo a clientes del plan de pago**. Además, abrir una cuenta de Azure **pide tarjeta**. | **crítica** | HECHO: términos de producto de Microsoft, sección TTS: https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA · cuenta: https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account · F0 = 0,5 M caracteres al mes: https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/ | **Decisión tuya** (pregunta 1). (a) TTS **local y libre**, MeloTTS (MIT), generado una vez en tu PC: costo cero, calidad algo menor. (b) Azure S0, pagando una vez ≈ US$ 2–5 por todo el contenido (CÁLCULO: ~150–300 mil caracteres × US$ 15 por millón). Esto rompe el "cero" en unos pocos dólares. En cualquier caso, avisar en la app de que la voz es sintética (lo exige el código de conducta de Azure). |
| A-10 | El plan pone "Ollama + Qwen en local" como respaldo del LLM, pero eso **no corre en un teléfono** (qwen3 4b pesa 2,5 GB y necesita ~8 GB de RAM). P5 promete una alternativa gratuita para cada proveedor, lo que no se cumple en el dispositivo. | media | HECHO: https://ollama.com/library/qwen3 | Ollama solo como herramienta **del pipeline en tu PC**. En la app, el respaldo del roleplay son los diálogos guionados (A-01). |
| A-11 | El estado **"verificado-2-modelos"** da una falsa seguridad: dos LLM pueden coincidir en el mismo error. Además, el ROL (4) me pide ser "hablante nativo", y no lo soy. | alta | P8 y el ROL. | Renombrar los estados: `borrador-ia` → `revisado-ia` → `revisado-humano` → `verificado-nativo`. La app muestra un aviso visible mientras un ítem no está `verificado-nativo`. Cambiar el ROL (4) a "revisor experto en mandarín que **marca sus dudas** para un nativo". |
| A-12 | El guardián de cuota que corta "al 90 % del límite **mensual**" no encaja con la realidad: Cloudflare cuenta por día, Groq y OpenRouter por minuto y por día, y Azure F0 ya está **topado** (no cobra, solo rechaza). En la v0.1 no hay ningún servicio en línea. | media | HECHO: https://developers.cloudflare.com/workers/platform/limits/ · https://openrouter.ai/docs/api-reference/limits · https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits | Guardián en la **v0.2**, con límites por ventana (minuto, día o mes) en la configuración (RNF-04). Preferir siempre servicios que **topan en vez de cobrar**. |
| A-13 | "Publicar con Rive es de pago": **no lo verifiqué**. | baja | — | Marcarlo como `[NECESITA CLARIFICACIÓN]` en research.md. Como Rive está fuera de la v1, no bloquea nada. |
| A-14 | **El pinyin no sigue una regla fija.** Unos ítems muestran el cambio de tono (等一下 *yíxià*, 不至于 *bú*) y otros no: 老板 *lǎobǎn* se dice *láobǎn*, 可以 se dice *kéyǐ*, 你好 se dice *níhǎo*, 买单 se dice *máidān*. La spec pide "pinyin con cambios de tono reales". | alta | Chunks c009, c011, c017, c022, c024 y c023 (libro). | Dos campos: `pinyin` (de diccionario, con 一 y 不 en su forma cambiada, como hacen los libros) y `pinyin_habla` (todos los cambios: 3-3, 一, 不 y neutros). La curva de tono usa `pinyin_habla`. Una prueba automática los compara. |

## 2. Ambigüedades y requisitos sin criterio verificable

| ID | Hallazgo | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|
| A-15 | "Sesión 50/20/30" y "audio = 65 % del tiempo": no dice si se mide en tiempo, en número de tarjetas o en intentos. No se puede probar. | media | §4 y P7. | Definir que se mide en **número de actividades**, con un margen de ± 10 %, y escribir un criterio Dado/Cuando/Entonces. |
| A-16 | RF-05 lista **4 tipos de tarjeta por ítem**. Si cada tipo es una tarjeta FSRS, se cuadruplica el trabajo: 2.700 ítems → 10.800 tarjetas. Los ritmos (5/10/20 nuevos al día) dejan de cuadrar. | alta | RF-05 y la tabla de ritmos. | Decidir: **1 tarjeta FSRS por ítem**, y el tipo de ejercicio se elige en cada repaso. O, como máximo, 2 tarjetas (comprender y producir). |
| A-17 | RF-01, el diagnóstico adaptativo, no tiene criterio de acierto, y el usuario actual **empieza de cero**. | media | RF-01 y §2. | Pasarlo a la v0.3. En la v0.1, preguntar "¿empiezas de cero? sí / ya sé algo", y en el segundo caso hacer una prueba simple de 30 ítems de HSK1. |
| A-18 | RF-08: "≥ 95 % de vocabulario conocido" no define qué es "conocido". | media | RF-08. | "Conocido" = ítem con estabilidad FSRS ≥ 7 días, o visto y acertado ≥ 2 veces. |
| A-19 | RNF-03: "arranque < 2 s" no dice en qué dispositivo, en qué red ni si es la primera carga. En la web, Skia descarga ~2,9 MB extra. | media | HECHO: https://shopify.github.io/react-native-skia/docs/getting-started/web | Medir en tu teléfono real, en arranque en frío y desde la segunda apertura. En la web, cargar Skia solo en las pantallas que lo usan. |
| A-20 | RF-15 no dice qué cuenta como "día estudiado" ni qué pasa al tercer día sin estudiar. | media | RF-15 y el informe 03. | Ver las mejoras G1–G3 del informe 03 (semanas constantes, día mínimo bajo, reparar). |
| A-21 | **Contraste.** Lo calculé para todos los pares. Todos los textos pasan 4,5:1 en ambos temas. **Fallan los elementos gráficos** (la norma WCAG 1.4.11 pide 3:1 si el elemento informa algo). Además, la prueba automática no dice **qué pares** comprueba. | media | CÁLCULO (fórmula de WCAG): borde sobre fondo 1,32 (claro) y 1,88 (oscuro); burbuja farol sobre fondo claro 1,65; **sello 朱砂 sobre fondo oscuro 2,59**. Textos: entre 5,0 y 15,7. | Escribir la lista de pares en el design-system. Sello en oscuro: aclararlo (≈ #D0493E) o ponerle un borde claro. Burbuja del usuario en claro: añadir un borde de 3:1. Bordes decorativos: declarar que no informan nada. |
| A-22 | RF-17b–c: "descarga diferencial" y "estado al día" no tienen criterio. | baja | RF-17. | Criterio: "Dado un paquete v3 instalado, cuando sale el v4, entonces solo se descargan los archivos cuyo hash cambió, y la app muestra 'al día'". |
| A-23 | **Falta**: (1) **respaldo de tus datos**, porque si pierdes el teléfono pierdes el progreso (RF-12 es solo manual); (2) **respaldo de la clave de firma del APK**, porque si se pierde ya no puedes actualizar la app instalada; (3) cómo instalar un APK fuera de Play Store. | alta | No aparece en el prompt. | Añadir: recordatorio semanal de exportar el progreso, y un "export automático a archivo" opcional. Guardar la keystore en 2 lugares. Una guía de instalación paso a paso en docs/. |
| A-24 | No hay un **esquema** del ítem con valores permitidos. La semilla usa `region: "norte"` y `"norte-pekin"` sin definirlos, y le faltan campos que la propia spec exige: ejemplos, audio, fuente, licencia y `pinyin_habla`. **La semilla no cumple su propia spec.** | media | §3 de la spec, P6 y los 26 chunks. | Definir `content/schema/item.schema.json` con listas cerradas para registro, región, vigencia, función y estado. Marcar la semilla como "parcial" hasta completarla. |

## 3. Exceso de alcance: recorte propuesto para la v0.1

| ID | Hallazgo | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|
| A-30 | La v0.1 incluye curva de tono, sellos animados, diagnóstico, Skia y Lottie, el guardián de cuota y 3 temas. Es demasiado para validar rápido la idea en tu teléfono. | alta | Hoja de ruta v0.1 y el informe 04. | **v0.1 = "puedo estudiar HSK1 cada día en mi teléfono"**: fichas, FSRS (1 tarjeta por ítem), 3 ritmos fijos, sesión diaria, audio pregrabado, **grabarte y escucharte** (sin curva), pinyin en 3 modos, temas claro/oscuro/automático, export/import, sellos simples (sin mapa), "semanas constantes", recordatorio local y actualización automática (A-04). Además, **una prueba técnica de 1 día** de la curva de tono en tu teléfono. **Pasan a la v0.2**: curva de tono, mapa de sellos, Skia, ritmo personalizado y guardián de cuota. **Pasa a la v0.3**: diagnóstico. **Se elimina**: Lottie (se reemplaza con Reanimated). |
| A-31 | En la v0.4, Supabase gratis **pausa el proyecto tras 1 semana sin actividad** y permite solo 2 proyectos. | media | HECHO: https://supabase.com/pricing | Aceptarlo (un usuario activo lo mantiene despierto) y documentar cómo reactivarlo. Como alternativa, sincronizar con un archivo en Google Drive del usuario (sin servidor). |

## 4. Viabilidad técnica (verificada en la documentación actual)

Expo SDK actual: **58** (https://docs.expo.dev/versions/latest/).

| ID | Tecnología | Estado | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|---|
| A-25 | **expo-sqlite en web** | Funciona, con condiciones: hay que añadir `wasm` a Metro y enviar las cabeceras COOP/COEP en desarrollo **y en el hosting**. No tiene búsqueda de texto completo (FTS). Safari **borra los datos de sitios no instalados tras 7 días sin uso**; las apps añadidas a la pantalla de inicio sí los conservan. | alta | HECHO: https://docs.expo.dev/versions/latest/sdk/sqlite/ · https://sqlite.org/wasm/doc/trunk/persistence.md · https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ | Añadir las cabeceras al plan (Cloudflare Pages las permite con un archivo `_headers`). Pedir `navigator.storage.persist()`. En iPhone, obligar a instalar en la pantalla de inicio. Una prueba de "los datos sobreviven al recargar" en Chrome, Firefox y Safari. |
| A-26 | **react-native-skia en web** | Funciona. CanvasKit pesa ~2,9 MB comprimido y se carga aparte. Viene incluido en Expo Go. | media | HECHO: https://docs.expo.dev/versions/latest/sdk/skia/ · el tamaño solo lo confirmé en el fragmento del buscador. | En la v0.1 no usar Skia: basta `react-native-svg` + Reanimated. Skia desde la v0.2, cargado solo en las pantallas de tono y tinta. |
| A-27 | **Detección de tono (YIN) con micrófono** | Viable. `expo-audio` (SDK 58) trae `useAudioStream`, que da audio PCM en tiempo real en Android, iOS y **web**, y funciona en Expo Go. Encima se usa YIN o la librería `pitchy` (MIT). La latencia < 300 ms es alcanzable (OPINIÓN: un búfer de 2.048 muestras a 48 kHz son unos 43 ms). En el PWA de iPhone el micrófono **falla a veces** según reportes de errores de WebKit. | media | HECHO: https://docs.expo.dev/versions/latest/sdk/audio/ · https://registry.npmjs.org/pitchy/latest · https://bugs.webkit.org/show_bug.cgi?id=226620 | Prueba técnica en tu teléfono antes del plan de la v0.2. Plan B: `react-native-audio-api` (Software Mansion), que necesita un build de desarrollo. |
| A-28 | **hanzi-writer en React Native** | El original es para el navegador (DOM y SVG). Existe un port **`@jamsch/react-native-hanzi-writer`** (MIT) que usa react-native-svg y Reanimated, y sirve en nativo y en web. | baja | HECHO: https://registry.npmjs.org/@jamsch/react-native-hanzi-writer/latest | Usar el port en ambas plataformas, en lugar de "Skia en nativo + hanzi-writer en web" (eso son dos implementaciones). |
| A-29 | **Lottie en web, service worker y EAS** | **Lottie**: en web necesita el paquete extra `@lottiefiles/dotlottie-react`. **Service worker**: Expo **no** trae uno; recomienda Workbox después de `expo export` y advierte que puede causar comportamientos raros. **EAS gratis**: 15 builds de Android, EAS Update con 1.000 usuarios activos al mes y 100 GiB, sin cobros extra posibles en la cuenta gratuita. | baja | HECHO: https://github.com/lottie-react-native/lottie-react-native · https://docs.expo.dev/guides/progressive-web-apps/ · https://expo.dev/pricing · https://docs.expo.dev/billing/plans/ | Quitar Lottie. Service worker con Workbox `generateSW` sobre `dist/`. EAS gratis alcanza de sobra; para ahorrar cuota se puede compilar en local. |

## 5. Riesgos para el costo cero (límites actuales, verificados)

| ID | Servicio | Límite gratuito actual | Riesgo | Sev. | Fuente |
|---|---|---|---|---|---|
| A-09 | Azure Speech F0 | TTS 0,5 M caracteres al mes; voz a texto 5 h al mes (incluye la evaluación de pronunciación, también en zh-CN); 1 petición de voz a texto a la vez. | Derechos sobre el audio solo en el plan de pago, y la cuenta pide tarjeta (ver arriba). | crítica | https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/ |
| A-32 | Google Cloud TTS | Unos 4 M caracteres al mes en voces estándar (las páginas de Google se contradicen). | **Exige activar la facturación**, así que puede cobrar si te pasas. | alta | https://cloud.google.com/text-to-speech/pricing |
| A-33 | Vercel Hobby | 100 GB de transferencia y 1 M de invocaciones. | **Solo uso personal y no comercial**: choca con vender la app en la v1.0. | media | https://vercel.com/legal/terms |
| — | GitHub Pages | 1 GB por sitio y 100 GB al mes (límite flexible). | Prohíbe usarlo como hosting gratuito de un negocio comercial. El audio puede superar 1 GB. | media | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits |
| — | Netlify Free | 300 créditos al mes con tope estricto (nunca cobra). 1 GB de transferencia = 20 créditos. | Solo ~15 GB al mes de transferencia. | baja | https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ |
| — | **Cloudflare Pages + R2 + Workers** | Pages: 25 MiB por archivo, 20.000 archivos y 500 builds al mes. R2: 10 GB con **salida gratis**. Workers: 100.000 peticiones al día. | **La mejor opción** para la web, el audio y el proxy. | — | https://developers.cloudflare.com/pages/platform/limits/ · https://developers.cloudflare.com/r2/pricing/ · https://developers.cloudflare.com/workers/platform/limits/ |
| — | Supabase Free | 500 MB de base de datos, 50.000 usuarios activos al mes, 2 proyectos. | Se pausa tras 1 semana inactivo (A-31). | media | https://supabase.com/pricing |
| A-34 | Gemini API gratis | Disponible en Perú. Los límites exactos solo se ven dentro de AI Studio. | En el plan gratis **Google usa tus textos para mejorar sus productos y personas pueden leerlos**. Choca con P10 (privacidad) si se envían frases del usuario. | alta | https://aistudio.google.com/docs/terms · https://aistudio.google.com/docs/available-regions |
| — | Groq / OpenRouter (modelos gratis) | OpenRouter: 20 peticiones por minuto y 50 al día sin comprar créditos. Groq: los límites del plan gratis solo se ven dentro de la cuenta. | Límites bajos, pero topan en vez de cobrar. | baja | https://openrouter.ai/docs/api-reference/limits · https://console.groq.com/docs/rate-limits |
| — | Expo EAS Free | 15 builds de Android, Update con 1.000 usuarios activos y 100 GiB. | Ninguno para un usuario. | baja | https://expo.dev/pricing |

## 6. Calidad lingüística de los 26 chunks semilla

OPINIÓN de revisor experto. **No soy nativo**: las filas marcadas "duda" necesitan un nativo.

Primero, un problema general de la semilla:

| ID | Hallazgo | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|
| L-00 | A todos los ítems les faltan los ejemplos (≥ 3), el audio, la fuente, la licencia y el pinyin hablado. | alta | Spec §3 y P6. | Ver A-24. |

### 6.1 Errores

| ID | Chunk | Hallazgo | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|---|
| L-01 | c006 然后 | **Equivalente "de libro" incorrecto.** 以后 significa "en el futuro / después de (algo)"; no sirve para encadenar acciones. Confundir 然后 con 以后 es un error típico de estudiantes, y la ficha lo enseñaría. Además, 然后 ya es estándar. | **alta** | Uso estándar: 先…然后… para secuencias; 以后 = "de ahora en adelante". | `libro`: 接着 / 之后. Nota: "No lo confundas con 以后 ('en el futuro')". |
| L-02 | c009 不好意思 | **Traducción literal incorrecta.** "No es buena intención" no es lo que significa. 好意思 es "tener el descaro / no sentir vergüenza"; 不好意思 es "me da vergüenza / me da pena". | **alta** | Significado léxico de 好意思. | `literal`: "me da pena / me da vergüenza". |
| L-03 | c022 老板 | Pinyin sin el cambio 3-3: se dice *láobǎn*. | alta | Regla del tercer tono. | Ver A-14 (`pinyin_habla`: láobǎn). |
| L-04 | c024 买单 | Igual: se dice *máidān*. Además, 买单 viene del cantonés 埋单; en el norte 结账 es igual de común. | media | Regla 3-3 y origen. | `pinyin_habla`: máidān. Añadir la nota del origen. |
| L-05 | c023 帅哥 / 美女 | (1) **Son dos ítems en uno**: no se pueden repasar ni grabar por separado. (2) El equivalente `libro` 你好 no es una forma de llamar a alguien. (3) Según el contexto, 美女 puede incomodar. | media | Esquema y uso. | Separar en c023a y c023b. `libro`: 服务员 (para meseros) o 您好. Nota: "Con 美女, mejor solo en tiendas y restaurantes". |
| L-06 | c007 算了 | El equivalente `libro` 不用了 significa "no hace falta"; no es "olvídalo". | media | Semántica. | `libro`: 那就不要了 / 不必了. Mantener la nota sobre el tono molesto. |
| L-07 | c013 差不多 | "Ya basta" solo aplica a **差不多了**. Sin 了 significa "más o menos". | media | Uso. | Nota: "差不多了 = 'ya está bien / ya basta'". |

### 6.2 Dudas para un nativo

| ID | Chunk | Hallazgo | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|---|
| L-08 | c004 真的假的 | ¿Nivel 1? 假 no es claramente HSK1. El nivel de cada chunk debería salir del temario, no de la intuición. | media (duda) | Temario HSK 2025. | Regla: el nivel del chunk = el nivel más alto de sus palabras según el temario, salvo una excepción justificada. |
| L-09 | c020 666 | Jerga en nivel 2 (ver A-06). "En declive" es plausible, pero necesita fecha de revisión. | media | — | Añadir el campo `revisado_en` y revisar la vigencia de la jerga cada año. |

### 6.3 Detalles menores

| ID | Chunk | Hallazgo | Sev. | Evidencia | Cambio propuesto |
|---|---|---|---|---|---|
| L-10 | c015 好吧 | "好的 es un sí con entusiasmo" exagera: 好的 es un "ok" neutro y amable. | baja | Uso. | "好的 es un sí normal y dispuesto". |
| L-11 | c016 就是嘛 | El equivalente `libro` 对啊 también es coloquial. | baja | — | `libro`: 我也这么认为. |
| L-12 | c012 怎么了 | Es más natural 发生什么事了 que 发生了什么. | baja | — | Cambiar `libro`. |
| L-13 | c018 靠谱 | La traducción literal "apegado a la partitura" es una etimología popular. | baja (duda) | — | `literal`: "pegado al patrón (谱)" y marcarlo como etimología popular. |
| L-14 | c005 那个 | Bien. Falta su pareja 这个 *zhèige* como muletilla. | baja | — | Añadir la nota. |
| L-15 | c026 得嘞 | Correcto y bien marcado como pekinés. La región `norte-pekin` no existe en ninguna lista definida. | baja | Ver A-24. | Lista cerrada de regiones. |
| L-16 | c011 等一下 | En el habla rápida, 下 suele ir en tono neutro: *děng yíxia*. | baja | — | `pinyin_habla`: děng yíxia. |

**Correctos sin cambios**: c001, c002, c003, c008, c010, c014, c017, c019, c021 y c025.

## 7. Licencias

| ID | Recurso | Licencia (HECHO) | Implicación (OPINIÓN, no es asesoría legal) | Sev. | Cambio propuesto |
|---|---|---|---|---|---|
| A-35 | CC-CEDICT | CC BY-SA 4.0 (https://www.mdbg.net/chinese/dictionary?page=cc-cedict) | Lo que **derives** de CEDICT (definiciones adaptadas) también debe ser BY-SA. El código de la app no queda afectado. | media | Guardar los campos derivados de CEDICT en un archivo aparte, con licencia BY-SA, y tu contenido original por separado. |
| A-36 | Tatoeba | Frases: CC BY 2.0 FR (algunas CC0). **El audio tiene la licencia de cada autor**; si el campo de licencia está vacío, no se puede reutilizar fuera de Tatoeba. | Hay que filtrar el audio por licencia. | media | Usar solo las frases (con atribución por frase) y no el audio de Tatoeba. |
| A-37 | hanzi-writer / hanzi-writer-data | Código MIT. Datos: Arphic Public License (https://github.com/chanind/hanzi-writer-data). | Puedes redistribuir los datos sin cambios **incluyendo el texto de la licencia**. Si los modificas, los cambios quedan bajo Arphic. | baja | Incluir ARPHICPL.TXT y una pantalla de créditos. P12 ya lo menciona. |
| A-38 | Fuentes | Todas OFL 1.1. **LXGW WenKai reserva los nombres "LXGW" y "霞鹜". Noto Sans SC reserva "Source".** Ma Shan Zheng, Zhi Mang Xing y Long Cang no reservan nombres. | **Recortar una fuente es modificarla**: la versión recortada de LXGW WenKai o de Noto **no puede llevar su nombre original**. Esto choca con RNF-06 si no se renombran. | alta | El script de recorte **renombra** las fuentes (p. ej. "MDC-Kai") e incluye el OFL.txt. Fuentes: https://raw.githubusercontent.com/lxgw/LxgwWenKai/main/OFL.txt · https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/OFL.txt |
| A-39 | Temario HSK 2025 | El PDF **no declara licencia** ni permiso de reutilización. | Riesgo bajo si solo usas hechos (palabra, nivel) con atribución. Riesgo mayor si copias ejemplos o textos. Que otros repositorios lo redistribuyan no prueba que haya permiso. | media | Guardar solo la palabra y su nivel, con atribución. Pedir asesoría legal antes de cobrar (P12). |
| A-40 | Audio TTS | Ver A-09. | — | crítica | — |
