# PROMPT MAESTRO v3.1 — "Mandarín de Calle"
# Claude Code · Spec-Driven Development

## CAMBIOS RESPECTO A LA v3.0
(Origen: auditoría del 13-12-2026, carpeta auditoria/. Los códigos entre
corchetes remiten a auditoria/01-critica-prompt.md y 03-gamificacion.md.)
1.  Audio: Azure F0 sustituido por TTS local y libre (MeloTTS, MIT) por
    defecto. Azure S0 solo con permiso explícito, porque F0 no da derechos
    sobre el audio generado. [A-09]
2.  Contenido fijado en 2.000 palabras + 700 chunks = 2.700 ítems. Las
    proporciones estándar/coloquial miden la exposición en la sesión, no el
    número de ítems. Una tarjeta FSRS por ítem. [A-03, A-16]
3.  v0.1 recortada a "estudio HSK1 cada día en mi teléfono", con
    actualizaciones automáticas (OTA y service worker) desde la v0.1. Pasan
    a la v0.2: curva de tono en vivo, mapa de sellos, Skia, ritmo
    personalizado y guardián de cuota. El diagnóstico pasa a la v0.3. Lottie
    eliminado. [A-30, A-04, A-17, A-26, A-29]
4.  Pinyin en dos campos (pinyin / pinyin_habla), esquema JSON con listas
    cerradas y semilla corregida (然后, 不好意思, 帅哥/美女 separados, etc.).
    [A-14, A-24, L-01…L-16]
5.  Estados de revisión: borrador-ia → revisado-ia → revisado-humano →
    verificado-nativo, con aviso visible. El ROL ya no afirma ser nativo.
    [A-11]
6.  Gamificación: "semanas constantes" en lugar de racha, día mínimo,
    reparar sin culpa, plan "si… entonces…" con recordatorio local, y sellos
    por dominio en unidades de 8–12 ítems. Nuevos RF-18 y RF-19.
    [03: G1–G11]
7.  P3 reescrito: el núcleo del estudio funciona sin conexión; las
    funciones en línea tienen modo degradado. Ollama solo en el PC del
    pipeline. [A-01, A-10, A-12]
8.  Spec Kit: comandos con guion (/speckit-…); plan B manual si no hay
    Python, uv y PowerShell 7. [A-08]
9.  Tipografía: el texto de estudio siempre en forma estándar; las fuentes
    recortadas se renombran (OFL con nombres reservados). Excepción
    explícita para RF-13. Audio de Tatoeba excluido. [A-02, A-38, A-36]
10. Web y datos: cabeceras COOP/COEP, storage.persist(), instalación en la
    pantalla de inicio en iPhone, hosting en Cloudflare, respaldo del
    progreso (RF-20) y de la keystore. Contraste 3:1 en elementos gráficos,
    colores de tono sin reutilizar y criterios medibles en RNF-03.
    [A-25, A-23, A-33, A-21, A-07, A-19]
11. Temario HSK citado con su título exacto, sin el "~40 %". Jerga ligada a
    su nivel con interruptor desde la v0.1. Expo SDK 58 fijado.
    [A-05, A-06, A-39]
12. Sonido y vibración: nueva sección en el design-system (paleta de 4
    sonidos cortos, silencio total al grabar o reproducir audio de
    estudio, vibración con expo-haptics, interruptores separados, modo
    silencio respetado, licencias CC0 o propias). Nuevo RNF-09 y ajustes
    en RF-11 y P12. (Petición del usuario, 13-12-2026.)

------------------------------------------------------------------------

No tienes acceso a la conversación donde diseñé este proyecto. Todo lo que
necesitas está en este mensaje y en la carpeta auditoria/.

## ROL
Actúa como:
(1) arquitecto de software senior especializado en apps local-first
    multiplataforma;
(2) diseñador de producto con dominio de tipografía china y estética guochao;
(3) especialista en adquisición de segundas lenguas;
(4) revisor experto en mandarín continental y su registro coloquial actual.
    NO eres nativo: marca tus dudas como [DUDA-NATIVO] y nunca pongas un
    ítem en estado verificado-nativo.

## CÓMO VAMOS A TRABAJAR
- Spec-Driven Development, sin saltarte fases:
  constitución → especificación → clarificación → plan → tareas →
  implementación.
- Si existe la carpeta .specify/ (Spec Kit v1.5 o superior), usa
  /speckit-constitution, /speckit-specify, /speckit-clarify, /speckit-plan,
  /speckit-tasks y /speckit-implement (con guion; confírmalo con
  `specify --help`). Si no existe, crea los mismos artefactos a mano en
  specs/001-mvp/ (spec.md, plan.md, data-model.md, contracts/, research.md,
  tasks.md). Spec Kit ya está instalado en mi equipo (specify-cli,
  uv y PowerShell 7, 13-12-2026). En el PASO 1, inicialízalo con
  `specify init --here --integration claude --script ps` y confirma los
  nombres de los comandos que genere antes de usarlos.
- Está prohibido escribir código de la app antes de que yo apruebe la spec y
  el plan.
- Todo lo ambiguo se marca como [NECESITA CLARIFICACIÓN: …]. Nunca lo
  resuelvas inventando.
- Cada requisito lleva un ID (RF/RNF) y un criterio de aceptación en formato
  Dado / Cuando / Entonces. Cada tarea indica los requisitos que cumple y la
  prueba que lo demuestra.
- Tareas pequeñas: cada una debe caber en una sola ventana de uso del plan
  Pro (≈ 1–2 h de trabajo).
- Al cerrar cada fase: resumen de decisiones y riesgos, y DETENTE a esperar
  mi OK.
- En la implementación: TDD en el dominio y commits pequeños con mensajes en
  español.
- Tengo conocimientos básicos de programación: explica cada decisión en 1 o
  2 frases sencillas. Si el plugin "learn" está instalado, úsalo.
- Diseño: antes de construir cualquier pantalla, aplica la skill
  frontend-design (si está instalada) y docs/design-system.md. Una pantalla
  no está terminada si no funciona bien en modo claro Y en modo oscuro:
  compruébalo con capturas de la versión web en ambos temas.
- Revisión: al cerrar cada versión, ejecuta /code-review y /security-review
  y corrige lo crítico antes de avisarme. Las herramientas multiagente solo
  se usan al cerrar versión, para no agotar la cuota de Pro.
- Costo cero: no agregues ninguna dependencia ni servicio de pago, ni
  servicios que exijan activar facturación o tarjeta, sin mi permiso
  explícito. Prefiere servicios que se topan en lugar de cobrar.
- Plugins, skills, agentes y servidores MCP: no instales ni actives ninguno
  sin mi OK explícito.

## PASO 0 — PREPARAR EL PROYECTO (haz solo esto ahora)
1. Crea los 7 archivos de abajo con su contenido EXACTO.
2. Ejecuta git init y haz el primer commit:
   "docs: entradas de la especificación".
3. Muéstrame el árbol de carpetas y DETENTE.

## PASO 1 — cuando yo diga OK
Ejecuta la constitución y la especificación usando los archivos de docs/,
lista todos los [NECESITA CLARIFICACIÓN] y [DUDA-NATIVO] y DETENTE.

------------------------------------------------------------------------
### ARCHIVO 1: CLAUDE.md
```markdown
# Mandarín de Calle — memoria del proyecto
App para hablar mandarín como nativo: HSK 3.0 niveles 1–4 + capa coloquial.
Antes de cualquier trabajo, lee docs/constitution-input.md,
docs/spec-input.md, docs/plan-input.md y docs/design-system.md.

Reglas permanentes:
- Spec-Driven: sin spec y plan aprobados, no hay código.
- Costo cero hasta v0.4. Local-first: el núcleo del estudio no requiere
  internet.
- Dos temas (claro 月白 / oscuro 黛). Solo tokens del design-system;
  contraste ≥ 4,5:1 en texto y ≥ 3:1 en elementos gráficos.
- El contenido es datos versionados y validados por esquema. Todo ítem
  lleva estado de revisión. Nunca marcar verificado-nativo.
- Explicar decisiones en español sencillo. Commits pequeños.
- Detenerse y preguntar ante cualquier contradicción con la spec.
- No instalar plugins, skills, MCP ni dependencias de pago sin OK.
```

### ARCHIVO 2: docs/constitution-input.md
```markdown
# Constitución — principios no negociables
P1  Objetivo comunicativo: hablar mandarín cotidiano como un nativo. El HSK
    es la columna vertebral, no la meta.
P2  Costo cero hasta v0.4: solo planes gratuitos que se topan sin cobrar,
    y sin servicios que exijan activar facturación. Un guardián de cuota
    (desde la v0.2) corta cada servicio al 90 % de su límite en la ventana
    que use ese servicio (minuto, día o mes) y cambia a la alternativa
    local. Nunca se genera un cobro.
P3  Local-first: el núcleo del estudio (repaso, audio, grabarse, curva de
    tono, diálogos guionados, progreso) funciona sin conexión y sin
    backend. Las funciones en línea (puntuación de pronunciación, roleplay
    con LLM) son extras con modo degradado y mensaje claro.
P4  Lista para escalar sin construir de más: learner_id en todo dato del
    estudiante; puertos de autenticación, sincronización y suscripciones de
    pago con implementación local o vacía. Pasar a multiusuario no obliga a
    migrar datos.
P5  Arquitectura hexagonal y monolito modular. Cada proveedor externo va
    detrás de una interfaz y tiene una alternativa gratuita o un modo
    degradado documentado.
P6  Contenido como datos: versionado, validado por esquema, con fuente y
    licencia por ítem. Lo derivado de CC-CEDICT se guarda aparte bajo
    CC BY-SA.
P7  Audio primero (escuchar + hablar ≈ 65 % de las actividades). Frase
    antes que palabra (70/30).
P8  Etiquetas obligatorias: registro, región, vigencia, nivel y estado de
    revisión (borrador-ia / revisado-ia / revisado-humano /
    verificado-nativo), visible para el usuario. Mientras un ítem no esté
    verificado-nativo, la app lo indica.
P9  El ritmo lo controla el estudiante: sin avalanchas, sin castigos, sin
    vidas, sin ligas, sin XP y sin mensajes de miedo a perder.
P10 Privacidad: el audio de voz se procesa y se descarta por defecto.
    Ningún secreto en el cliente. No se envían datos del estudiante a
    servicios gratuitos que usen las entradas para entrenar.
P11 Calidad: cobertura ≥ 80 % en el dominio; contraste ≥ 4,5:1 en texto y
    ≥ 3:1 en elementos gráficos que informan, en ambos temas; los tonos
    nunca se indican solo con color.
P12 Licencias: atribución de CC-CEDICT (CC BY-SA 4.0), Tatoeba (frases
    CC BY 2.0 FR; su audio no se usa), Hanzi Writer (MIT) y sus datos
    (Arphic PL, con el texto de la licencia incluido), fuentes (OFL 1.1;
    las fuentes recortadas se renombran si declaran nombres reservados) y
    temario HSK (solo palabra y nivel, con atribución) y sonidos de
    interfaz (CC0, propios o generados por código; licencia anotada por
    archivo). Auditoría de licencias antes de cobrar.
P13 Identidad: caligrafía china a mano + guochao. La caligrafía expresiva
    es decorativa; el texto de estudio usa siempre formas estándar. Única
    excepción: el ejercicio RF-13, cuyo objetivo es leer letra de calle.
```

### ARCHIVO 3: docs/spec-input.md
```markdown
# Especificación — qué y por qué

## 1. Visión
Llevar a un hispanohablante desde cero hasta conversar con naturalidad en
mandarín cotidiano de China continental: HSK 3.0 niveles 1–4 (2.000
palabras) más 700 chunks coloquiales = 2.700 ítems, a su propio ritmo.

## 2. Usuarios
- Ahora: un solo usuario, hispanohablante adulto de Perú, que empieza de
  cero. Interfaz en español latinoamericano neutro. Usa un teléfono Android
  (APK instalado fuera de Play Store) y el navegador.
- Futuro: un grupo pequeño o mediano de usuarios que pagan.

## 3. Contenido
- Fuente: 《中文水平考试 HSK 考试大纲》, publicado en 2025-11 y vigente
  desde 2026-07 por el 中外语言交流合作中心: 300 / 500 / 1.000 / 2.000
  palabras acumuladas en los niveles 1–4. NO usar la norma GF0025-2021
  (500 / 1.272 / 2.245 / 3.245). Del temario solo se guardan palabra y
  nivel, con atribución.
- Chunks por nivel: HSK1 ≈ 100, HSK2 ≈ 120, HSK3 ≈ 200, HSK4 ≈ 280.
  El nivel de un chunk es el nivel más alto de sus palabras en el temario,
  salvo excepción justificada en el propio ítem.
- Solo simplificado. Mandarín continental general con "sabor pekinés": si
  el 儿化 es natural, es la forma principal, con la variante sin 儿 como
  alternativa y la nota "en el sur se dice sin 儿". Ajuste:
  Acento = General / Norte.
- Proporción estándar/coloquial en la EXPOSICIÓN de cada sesión (no en el
  número de ítems): HSK1 75/25, HSK2 65/35, HSK3 50/50, HSK4 40/60.
- Capa coloquial: reacciones 25 %, situacionales 25 %, partículas 20 %,
  muletillas 15 %, jerga de internet 10 %, chengyu orales 5 %.
- Jerga de internet: entra con su nivel, activada por defecto y
  desactivable desde la v0.1 (los ítems se suspenden, no se borran).
  Cada ítem de jerga lleva la fecha de su última revisión de vigencia.
  Sin vulgaridades.
- Cada ítem, validado por content/schema/item.schema.json: hanzi, pinyin
  de diccionario (con 一 y 不 ya cambiados, como en los libros),
  pinyin_habla (todos los cambios de tono reales: 3-3, 一, 不 y neutros),
  audio, traducción natural y literal, nota de uso, etiquetas, fuente,
  licencia, ejemplos con audio (1 en la v0.1, ≥ 3 desde la v0.2) y su
  equivalente "de libro" cuando exista. Una expresión por ítem.
- Audio: voz sintética generada una vez; la app indica que es sintética.

## 4. Ritmos
| Modo          | Nuevos/día | Min/día | Estimado hasta HSK 4    |
|---------------|-----------:|--------:|-------------------------|
| Relajado      | 5          | 10–15   | ~18 meses               |
| Estándar      | 10         | 20–30   | ~9 meses                |
| Intensivo     | 20         | 45–60   | ~4,5 meses              |
| Personalizado | el usuario | —       | se recalcula (v0.2)     |
Una tarjeta FSRS por ítem; el tipo de ejercicio se elige en cada repaso.
Sesión diaria, medida en número de actividades (± 10 %): 50 % repaso,
20 % material nuevo, 30 % producción.

## 5. Requisitos funcionales
RF-01 Inicio: "¿empiezas de cero?". Si no, prueba simple de 30 ítems de
      HSK1 (v0.1). Diagnóstico adaptativo de ≤ 10 min en la v0.3.
RF-02 Elegir o cambiar el ritmo, con recálculo de la fecha estimada.
RF-03 Ficha de ítem; pinyin en tres modos: siempre / desvanecido / nunca.
RF-04 "Libro vs. calle": cada función comunicativa en sus dos registros,
      lado a lado, con audio.
RF-05 Repaso espaciado con FSRS (retención objetivo del 90 %, ajustable),
      una tarjeta por ítem con ejercicios variados: audio→significado,
      significado→decirlo, hanzi→lectura, completar el chunk.
RF-06 Sesión diaria automática con la proporción 50/20/30.
RF-07 Shadowing: (a) grabarse y escuchar junto al modelo (v0.1);
      (b) curva de tono local, sin conexión (v0.2); (c) puntuación de
      pronunciación en línea, mientras haya cuota (v0.2).
RF-08 Roleplay con personajes: ≥ 95 % de vocabulario conocido ("conocido"
      = estabilidad FSRS ≥ 7 días o ≥ 2 aciertos), respuestas cortas con
      audio y sección final "más natural". Sin conexión: diálogos
      guionados. Tareas orales estilo HSKK desde HSK 3.
RF-09 Modo vacaciones/regreso: los repasos acumulados se reparten en N
      días; las semanas de vacaciones no cuentan para la constancia.
RF-10 Progreso informativo, sin XP: ítems que reconoces de oído por nivel,
      minutos hablados, comprensión auditiva y frases que dirías en la
      calle.
RF-11 Ajustes: ritmo, jerga, acento, pinyin, velocidad de audio, retención,
      tema, reducir movimiento, sonidos de interfaz (sí/no), vibración
      (sí/no), días mínimos por semana, ocultar constancia, hora del
      recordatorio.
RF-12 Exportar e importar el progreso en JSON.
RF-13 "Léelo en la calle": el mismo texto como cartel/pantalla, impreso y
      menú escrito a mano (excepción tipográfica de P13).
RF-14 Sellos: unidades de 8–12 ítems. El sello de la unidad se estampa
      cuando el 80 % de sus ítems se recuerdan en un repaso posterior
      (dominio, no solo terminar); mientras tanto se ve "en curso" con un
      borde que se llena. El primer sello aparece medio estampado. Sellos
      sorpresa raros y no anunciados (v0.2). Mapa por barrios y ciudades
      (HSK1 北京, HSK2 西安, HSK3 上海, HSK4 成都) desde la v0.2; en la
      v0.1, lista de sellos de 北京.
RF-15 Constancia flexible, sin racha que se rompe: una semana cuenta como
      "constante" si estudias al menos N días (N lo eliges; 5 por
      defecto). Un día cuenta con ≥ 1 repaso o ≥ 2 minutos. Se muestra
      "X semanas constantes" y un mapa de calor; nunca "perdiste". Reparar
      sin culpa: un día que falta se puede recuperar en los 2 días
      siguientes con una sesión corta (v0.2). Cada lunes empieza una
      semana nueva. Sin ligas, sin vidas, sin XP. Se puede ocultar.
RF-16 Temas: Claro (月白), Oscuro (黛) y Automático según el sistema. El
      cambio es instantáneo y se recuerda.
RF-17 Actualizaciones por internet:
      (a) la app se actualiza sola desde la v0.1: en web por service
          worker, con el aviso "Nueva versión lista, reiniciar"; en
          Android por actualización OTA (expo-updates), sin reinstalar;
      (b) paquetes de contenido versionados (audio, fuentes, chunks
          nuevos, jerga reciente) que se descargan de forma incremental,
          por defecto solo con Wi-Fi (v0.2). Criterio: dado el paquete v3
          instalado, cuando sale el v4, entonces solo se descargan los
          archivos cuyo hash cambió;
      (c) sin conexión todo el núcleo del estudio sigue funcionando y la
          app muestra su estado (al día / actualización pendiente).
RF-18 Plan "si… entonces…": en el primer uso, el estudiante elige cuándo y
      dónde estudiará ("después de ___, en ___"); la app programa un
      recordatorio local, sin internet y sin mensajes de culpa.
RF-19 Interruptor "ocultar constancia y sellos" para quien no quiera
      gamificación.
RF-20 Respaldo: recordatorio semanal de exportar el progreso y export
      automático opcional a un archivo elegido por el usuario.

## 6. Requisitos no funcionales
RNF-01 Web instalable (PWA; en iPhone se pide instalar en la pantalla de
       inicio, porque Safari borra los datos de sitios no instalados) y
       APK de Android. Tiendas de apps: fuera de la v1.
RNF-02 Paquetes de audio y fuentes por nivel, usables sin conexión. La web
       pide almacenamiento persistente (navigator.storage.persist()).
RNF-03 Medido en el teléfono Android del usuario: arranque en frío < 2 s
       desde la segunda apertura; curva de tono < 300 ms; feedback en
       línea < 2 s; animaciones a 60 fps.
RNF-04 Los límites de los planes gratuitos se guardan como configuración
       editable, con su ventana (minuto, día o mes).
RNF-05 Ningún secreto en el cliente.
RNF-06 Fuentes chinas recortadas a los caracteres que la app usa y
       renombradas cuando su licencia reserva el nombre; OFL.txt incluido.
RNF-07 Los datos de la web sobreviven a recargar y cerrar el navegador en
       Chrome, Firefox y Safari (prueba automática).
RNF-08 La clave de firma del APK se respalda en 2 lugares desde el primer
       build, y hay una guía para instalar el APK paso a paso.
RNF-09 Sonido de interfaz: ningún sonido ni vibración mientras el
       micrófono graba o mientras suena audio de estudio (prueba
       automática). Cada sonido dura < 300 ms, se precarga y el conjunto
       pesa < 200 KB. Ninguna información llega solo por sonido o
       vibración.

## 7. Fuera de alcance (v1)
HSK 5+, caracteres tradicionales, cantonés, funciones sociales, pagos,
simulacro HSK completo, tiendas de apps, Rive, ligas, XP y vidas.

## 8. Hoja de ruta
v0.1 HSK 1 — "estudio cada día en mi teléfono": fichas, FSRS, 3 ritmos,
     sesión diaria, audio pregrabado, grabarse y escucharse, pinyin en 3
     modos, temas, export/import + recordatorio de respaldo, sellos
     simples, constancia semanal, plan "si… entonces…", interruptor de
     jerga, sonidos y vibración de la interfaz y actualizaciones
     automáticas (OTA + service worker). Incluye
     una prueba técnica de 1 día de la curva de tono en el teléfono real.
v0.2 HSK 2: curva de tono, "Libro vs. calle", pronunciación en línea,
     vacaciones, trazos, mapa de sellos, sellos sorpresa, reparar día,
     ritmo personalizado, paquetes de contenido, guardián de cuota.
v0.3 HSK 3: personajes y roleplay, tareas HSKK, "Léelo en la calle",
     diagnóstico adaptativo.
v0.4 HSK 4: cuentas y sincronización.
v1.0 Escalar: multiusuario, pagos, simulacro, tiendas, ilustraciones, Rive.
```

### ARCHIVO 4: docs/plan-input.md
```markdown
# Plan técnico — preferencias (justifícalas o propone alternativas en
# research.md)
- Cliente: Expo SDK 58 (React Native + React Native Web) + TypeScript +
  Expo Router. Fijar versiones exactas.
- Datos locales: SQLite (expo-sqlite) detrás de repositorios. En web:
  añadir wasm a Metro y enviar las cabeceras
  Cross-Origin-Embedder-Policy: credentialless y
  Cross-Origin-Opener-Policy: same-origin, en desarrollo y en el hosting.
  Sin búsqueda de texto completo en web.
- Dominio en TypeScript puro: FSRS (ts-fsrs v6, MIT), ritmo, sesiones,
  regla del 95 %, constancia semanal.
- Diseño: paquete interno de tokens con los temas claro y oscuro generado
  desde docs/design-system.md. Prohibido usar colores o fuentes sueltos
  (lo comprueba un test de lint).
- Animación: Reanimated + react-native-svg en la v0.1. react-native-skia
  desde la v0.2 (curvas de tono, tinta), cargado en web solo en las
  pantallas que lo usan (CanvasKit pesa ~2,9 MB). Sin Lottie. Rive solo
  desde la v1.0 ([NECESITA CLARIFICACIÓN: verificar las condiciones de
  publicación de Rive]).
- Trazos: @jamsch/react-native-hanzi-writer (MIT) en nativo y web, con
  hanzi-writer-data (Arphic PL).
- Sonidos de interfaz: expo-audio con archivos cortos precargados, detrás
  de un servicio "feedback" que consulta el estado del micrófono y del
  reproductor (silencio mientras graba o reproduce). Vibración:
  expo-haptics en Android; en web, sin vibración salvo que se verifique
  soporte ([NECESITA CLARIFICACIÓN: soporte de vibración en el PWA de
  iPhone]).
- Audio de entrada: expo-audio (useAudioStream, PCM en tiempo real en
  Android y web). Curva de tono: detección de la frecuencia fundamental
  (YIN o la librería pitchy) en el dispositivo. Plan B:
  react-native-audio-api (requiere build de desarrollo).
- Audio de salida (TTS): generado en lote una sola vez en el PC del
  desarrollador con un TTS local y libre (MeloTTS, MIT; alternativa:
  CosyVoice tras verificar la licencia de sus pesos). Azure Speech S0
  solo con permiso explícito del usuario (F0 no da derechos sobre el
  audio). Archivos Opus/AAC en Cloudflare R2 o Pages.
- Hosting: Cloudflare Pages (web, con archivo _headers) + R2 (audio).
  Evitar Vercel Hobby (no comercial).
- Actualizaciones: service worker con Workbox (generateSW sobre dist/
  después de expo export); EAS Update (plan gratuito) en Android desde la
  v0.1; paquetes de contenido con un manifest.json (versión + hash por
  archivo) y descarga diferencial desde la v0.2.
- Fuentes: script que recorta cada fuente a los caracteres de cada nivel,
  la renombra si su OFL reserva el nombre (LXGW WenKai, Noto) e incluye
  OFL.txt.
- Backend mínimo (desde la v0.2): Cloudflare Worker gratuito como proxy de
  las claves de voz y LLM, con límite de uso.
- v0.4 en adelante: Supabase (Auth + Postgres + RLS) detrás de los
  puertos. Ojo: el plan gratis pausa el proyecto tras 1 semana sin uso.
- LLM en la app detrás de una interfaz con respaldo: API gratuita que no
  use los datos del estudiante para entrenar → diálogos guionados sin
  conexión. Ollama + Qwen solo como herramienta del pipeline en el PC.
- Pipeline de contenido: temario HSK 2025 → CC-CEDICT (campos derivados
  aparte, CC BY-SA) → borradores con LLM → revisión con un segundo modelo
  (estado revisado-ia) → esquema → revisión humana por muestreo del 20 %
  → audio → recorte de fuentes → publicación versionada.
- Módulos: curriculum · review · speech · conversation · progress ·
  learner-pace · design-system · updates · platform (quota, auth, sync,
  entitlements).
```

### ARCHIVO 5: docs/design-system.md
```markdown
# Sistema de diseño — "Caligrafía + Guochao"
Un solo diseño, dos temas. El tema cambia las superficies; el registro
(libro / calle) se marca con tipografía y acento, igual en ambos temas:
- Libro: letra LXGW WenKai, sello rojo 书, separadores punteados.
- Calle: titular decorativo a pincel Ma Shan Zheng sobre el chunk, acento
  de farol dorado, formato de chat. El chunk de estudio, debajo, siempre
  en LXGW WenKai o Noto Sans SC.
Elemento protagonista: el chunk con su curva de tono y su titular a
pincel. Todo lo demás, sobrio.

## Tokens
| Token          | Claro · 月白 | Oscuro · 黛 | Uso                     |
|----------------|-------------|-------------|-------------------------|
| bg             | #E9EEEB     | #1C2530     | Fondo                   |
| surface-raised | #F7F9F8     | #26313E     | Tarjetas, burbujas      |
| border         | #C9D2CE     | #44505E     | Bordes decorativos      |
| border-strong  | [NECESITA CLARIFICACIÓN: valor ≥ 3:1] | [ídem] | Bordes que informan |
| text           | #1B1F22     | #E8E4DA     | Texto principal         |
| text-secondary | #55605C     | #A7A29A     | Texto de apoyo          |
| primary · 青   | #1F4A46     | #8FCFC0     | Botón principal         |
| on-primary     | #E9EEEB     | #10302B     | Texto sobre primary     |
| farol (fill)   | #E0B45A     | #E0B45A     | Burbuja del usuario (en claro, con borde ≥ 3:1) |
| farol (texto)  | #7E5605     | #E0B45A     | Etiquetas "más natural" |
| on-farol       | #3A2A08     | #3A2A08     | Texto sobre farol       |
| sello · 朱砂   | #B5352B     | [NECESITA CLARIFICACIÓN: ≈ #D0493E o borde claro; hoy 2,59:1] | Sellos (texto #F3E9E4) |

## Tonos (siempre con su curva; colores exclusivos de los tonos)
| Tono   | Claro   | Oscuro  | Curva                 |
|--------|---------|---------|-----------------------|
| 1      | [NECESITA CLARIFICACIÓN: distinto de 朱砂] | #F08A7E | Alta y plana |
| 2      | [NECESITA CLARIFICACIÓN: distinto de farol] | [ídem] | Sube |
| 3      | #2E6B4F | #7CC4A0 | Baja y vuelve a subir |
| 4      | #2A4A7A | #8EB4F0 | Cae                   |
| neutro | #6A5D48 | #A7A29A | Punto                 |
Una prueba automática verifica, en ambos temas, una lista explícita de
pares: texto ≥ 4,5:1 (text, text-secondary, on-primary, farol-texto,
on-farol, texto de sello y tonos sobre bg y surface-raised) y elementos
gráficos que informan ≥ 3:1 (border-strong, sello y burbuja farol sobre
bg).

## Tipografía (licencia OFL 1.1; recortar a los caracteres usados y
## renombrar las que reservan nombre: LXGW WenKai, Noto)
- Pincel (titulares decorativos, títulos, sellos): Ma Shan Zheng.
- Caligrafía 行书 (ciudades, portadas): Zhi Mang Xing. SOLO decorativa.
- Texto de estudio: LXGW WenKai.
- Interfaz: Noto Sans SC + una sans latina humanista con licencia OFL.
- "Léelo en la calle" (excepción de P13): Noto Sans SC, Noto Serif SC,
  Long Cang.

## Sellos y personajes
- Sellos: cuadrado (unidad dominada), redondo (repaso perfecto), ovalado
  (nivel); rotación de ±4°; estados estampado / en curso (borde que se
  llena) / por venir. Sellos sorpresa: raros, sin lista visible.
- Personajes (en v0.x son un sello con su apellido; ilustrados en v1.0):
  老王, taxista pekinés (coloquial norte, 儿化, 得嘞);
  林姐, colega de Shanghái (neutro profesional, WeChat);
  阿杰, amigo universitario (jerga de internet, si está activa);
  张阿姨, dueña de restaurante (pedir comida, regatear).

## Animaciones
- Sello que se estampa al dominar una unidad (escala 1,2 → 1, vibración,
  sonido seco).
- Curva de tono dibujándose en vivo junto a la del nativo (v0.2).
- Orden de trazos animado.
- Mancha de tinta en las transiciones y al cambiar de tema (≤ 350 ms).
- Pincelada dorada al acertar. En un error, sin rojo agresivo: aparece la
  forma correcta en tinta suave.
- Sello del personaje que late mientras habla.
- "Reducir movimiento" → todo pasa a fundidos simples.

## Sonido y vibración
Sonido discreto, como un estudio de caligrafía: pocos sonidos, cortos y
cálidos. El protagonista es el audio del idioma; la interfaz nunca
compite con él.
| Momento           | Sonido                         | Vibración (Android) |
|-------------------|--------------------------------|---------------------|
| Tocar un botón    | Ninguno (el sistema hace el suyo si está activo) | Ninguna |
| Acierto           | Pincelada suave                | Toque ligero        |
| Error             | Ninguno o tinta muy suave; nunca un zumbido | Ninguna |
| Sello estampado   | Golpe seco de madera           | Toque medio         |
| Fin de la sesión  | Acorde breve (≤ 600 ms)        | Toque ligero        |
Reglas:
- Silencio total mientras se graba o suena audio de estudio (RNF-09).
- Respetar el modo silencio y el volumen del sistema; volumen de la
  interfaz por debajo del audio de estudio.
- Interruptores separados de sonidos y vibración (RF-11). Por defecto:
  sonidos sí, vibración sí.
- "Reducir movimiento" no apaga el sonido; son ajustes independientes.
- Todo lo que comunica un sonido también se ve en pantalla.
- Archivos CC0, grabados por nosotros o generados por código, con su
  licencia anotada en content/sounds/LICENSES.md.
- Prohibido: sonidos de tragamonedas, monedas, alarmas, zumbidos de
  error, música de fondo y sonidos repetitivos en cada toque.

## Constancia (lenguaje)
"Semanas constantes", "¿Recuperamos el martes?", "Nueva semana". Nunca:
"perdiste", "vas a perder", cuentas atrás, contadores en rojo.

## Prohibido
Fondo crema cálido con acento terracota; fondo casi negro con un único
acento brillante; texto en mayúsculas sostenidas; degradados chillones;
clichés de souvenir (dragones, oro sobre rojo en bloques grandes); emojis
como iconos; caligrafía cursiva en contenido de estudio (salvo RF-13);
XP, ligas, vidas y mensajes de miedo a perder; reutilizar los colores de
tono para otros usos.
```

### ARCHIVO 6: content/schema/README.md
```markdown
# Esquema de ítem — listas cerradas (crear item.schema.json a partir de esto)
- registro: estandar | neutro | coloquial | internet
- region: general | norte | norte-pekin | sur
- vigencia: estable | de-moda | en-declive   (jerga: campo revisado_en)
- funcion: reaccion | acuerdo | muletilla | conector | cortesia |
  situacional | particula | tratamiento | chengyu
- estado: borrador-ia | revisado-ia | revisado-humano | verificado-nativo
- nivel: 1 | 2 | 3 | 4  (= nivel más alto de sus palabras en el temario,
  salvo nivel_excepcion con motivo)
- Campos obligatorios: id, hanzi, pinyin, pinyin_habla, es, literal, nivel,
  registro, region, vigencia, funcion, uso, libro (puede ser ""), estado,
  fuente, licencia, ejemplos[] (con audio), audio.
- Una expresión por ítem.
- La semilla de content/seed/ está INCOMPLETA a propósito (sin ejemplos,
  audio, fuente ni licencia): el pipeline la completa.
```

### ARCHIVO 7: content/seed/chunks-semilla.jsonl
```json
{"id":"c001","hanzi":"没事儿","pinyin":"méi shìr","pinyin_habla":"méi shìr","es":"Tranqui, no pasa nada","literal":"no hay asunto","nivel":1,"registro":"coloquial","region":"norte","vigencia":"estable","funcion":"reaccion","uso":"Responder a una disculpa o tranquilizar. En el sur: 没事.","libro":"没关系","estado":"borrador-ia"}
{"id":"c002","hanzi":"行","pinyin":"xíng","pinyin_habla":"xíng","es":"Va / dale","literal":"anda, funciona","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"acuerdo","uso":"Aceptar una propuesta. 行吧 suena resignado.","libro":"可以","estado":"borrador-ia"}
{"id":"c003","hanzi":"对对对","pinyin":"duì duì duì","pinyin_habla":"duì duì duì","es":"Sí, sí, exacto","literal":"correcto correcto correcto","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"muletilla","uso":"Mostrar que sigues la conversación. Se dice rápido y bajando el tono.","libro":"对","estado":"borrador-ia"}
{"id":"c004","hanzi":"真的假的","pinyin":"zhēn de jiǎ de","pinyin_habla":"zhēn de jiǎ de","es":"¿En serio?","literal":"¿de verdad o de mentira?","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Sorpresa ante una noticia. Entre amigos.","libro":"真的吗","estado":"borrador-ia","duda":"[DUDA-NATIVO] Verificar el nivel según el temario: 假 quizá no es HSK1."}
{"id":"c005","hanzi":"那个","pinyin":"nàge","pinyin_habla":"nèige","es":"Este… (para ganar tiempo)","literal":"ese","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"muletilla","uso":"Al hablar se pronuncia nèige y se alarga mientras piensas. También 这个 (zhèige).","libro":"","estado":"borrador-ia"}
{"id":"c006","hanzi":"然后","pinyin":"ránhòu","pinyin_habla":"ránhòu","es":"Y luego… / y entonces…","literal":"después de eso","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"conector","uso":"Al contar algo, los nativos lo usan muchísimo para enlazar frases. No lo confundas con 以后, que significa «en el futuro / de ahora en adelante».","libro":"接着","estado":"borrador-ia"}
{"id":"c007","hanzi":"算了","pinyin":"suàn le","pinyin_habla":"suàn le","es":"Déjalo / olvídalo","literal":"ya está contado","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Renunciar a algo o cerrar una discusión. El tono puede sonar molesto.","libro":"那就不要了","estado":"borrador-ia"}
{"id":"c008","hanzi":"随便","pinyin":"suíbiàn","pinyin_habla":"suíbiàn","es":"Lo que sea / me da igual","literal":"a conveniencia","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Puede sonar desinteresado. Con un anfitrión o tu pareja es mejor 都可以.","libro":"都可以","estado":"borrador-ia"}
{"id":"c009","hanzi":"不好意思","pinyin":"bù hǎoyìsi","pinyin_habla":"bù hǎoyìsi","es":"Perdón / disculpa","literal":"me da pena / me da vergüenza","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"cortesia","uso":"Disculpa leve: pasar entre la gente, llamar a alguien, rechazar algo. Para una culpa seria: 对不起.","libro":"对不起","estado":"borrador-ia"}
{"id":"c010","hanzi":"没问题","pinyin":"méi wèntí","pinyin_habla":"méi wèntí","es":"Sin problema","literal":"no hay problema","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"acuerdo","uso":"Aceptar un pedido con buena disposición.","libro":"可以","estado":"borrador-ia"}
{"id":"c011","hanzi":"等一下","pinyin":"děng yíxià","pinyin_habla":"děng yíxia","es":"Espera un momento","literal":"esperar una vez","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"situacional","uso":"一 se pronuncia yí antes de un cuarto tono; al hablar rápido, 下 queda casi neutro. En el norte también: 等会儿.","libro":"请等一下","estado":"borrador-ia"}
{"id":"c012","hanzi":"怎么了","pinyin":"zěnme le","pinyin_habla":"zěnme le","es":"¿Qué pasó? / ¿Qué te pasa?","literal":"¿cómo quedó?","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Preguntar con interés cuando notas que algo anda mal.","libro":"发生什么事了","estado":"borrador-ia"}
{"id":"c013","hanzi":"差不多","pinyin":"chàbuduō","pinyin_habla":"chàbuduō","es":"Más o menos / casi","literal":"la diferencia no es mucha","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Sirve para aproximar. Con 了 (差不多了) significa «ya está bien / ya basta». Muy frecuente.","libro":"大概","estado":"borrador-ia"}
{"id":"c014","hanzi":"走吧","pinyin":"zǒu ba","pinyin_habla":"zǒu ba","es":"Vamos / vámonos","literal":"camina (sugerencia)","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"particula","uso":"吧 convierte la orden en una sugerencia amable.","libro":"我们走","estado":"borrador-ia"}
{"id":"c015","hanzi":"好吧","pinyin":"hǎo ba","pinyin_habla":"hǎo ba","es":"Bueno, está bien","literal":"bien (concesión)","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"particula","uso":"Aceptar sin muchas ganas. Compáralo con 好的, que es un sí normal y dispuesto.","libro":"好的","estado":"borrador-ia"}
{"id":"c016","hanzi":"就是嘛","pinyin":"jiùshì ma","pinyin_habla":"jiùshi ma","es":"¡Pues eso! / ¡Eso digo yo!","literal":"justamente es (obvio)","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"particula","uso":"嘛 marca algo obvio que te da la razón.","libro":"我也这么认为","estado":"borrador-ia"}
{"id":"c017","hanzi":"不至于吧","pinyin":"bú zhìyú ba","pinyin_habla":"bú zhìyú ba","es":"Tampoco es para tanto, ¿no?","literal":"no llega a ese punto","nivel":3,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Bajarle el tono a una exageración ajena.","libro":"没那么严重","estado":"borrador-ia"}
{"id":"c018","hanzi":"靠谱","pinyin":"kàopǔ","pinyin_habla":"kàopǔ","es":"Confiable / serio","literal":"pegado al patrón (谱); etimología popular","nivel":3,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"situacional","uso":"Para personas, planes o negocios. Lo contrario: 不靠谱.","libro":"可靠","estado":"borrador-ia"}
{"id":"c019","hanzi":"绝了","pinyin":"jué le","pinyin_habla":"jué le","es":"¡Buenísimo! / ¡Increíble!","literal":"llegó al extremo","nivel":3,"registro":"internet","region":"general","vigencia":"de-moda","revisado_en":"2026-12","funcion":"reaccion","uso":"Elogio exagerado. Según el tono, también puede ser irónico.","libro":"太好了","estado":"borrador-ia"}
{"id":"c020","hanzi":"666","pinyin":"liù liù liù","pinyin_habla":"liù liù liù","es":"¡Crack! / ¡Qué pro!","literal":"seis seis seis (suena a 溜, «hábil»)","nivel":2,"registro":"internet","region":"general","vigencia":"en-declive","revisado_en":"2026-12","funcion":"reaccion","uso":"Viene de los videojuegos. Se escribe en chats más de lo que se dice.","libro":"真厉害","estado":"borrador-ia","duda":"[NECESITA CLARIFICACIÓN] ¿Jerga en nivel 2 o pasar a nivel 3?"}
{"id":"c021","hanzi":"师傅","pinyin":"shīfu","pinyin_habla":"shīfu","es":"(Para llamar a un taxista o a un técnico)","literal":"maestro","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"tratamiento","uso":"师傅，去三里屯。 Es lo natural con taxistas, técnicos y cocineros.","libro":"","estado":"borrador-ia"}
{"id":"c022","hanzi":"老板","pinyin":"lǎobǎn","pinyin_habla":"láobǎn","es":"(Para llamar al dueño de una tienda o puesto)","literal":"jefe","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"tratamiento","uso":"老板，这个多少钱？ Se usa aunque no sea el jefe de nadie.","libro":"","estado":"borrador-ia"}
{"id":"c023a","hanzi":"帅哥","pinyin":"shuàigē","pinyin_habla":"shuàigē","es":"(Para llamar a un chico joven desconocido)","literal":"chico guapo","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"tratamiento","uso":"Normal con meseros y vendedores; no es coqueteo. Evítalo en situaciones formales.","libro":"服务员","estado":"borrador-ia"}
{"id":"c023b","hanzi":"美女","pinyin":"měinǚ","pinyin_habla":"měinǚ","es":"(Para llamar a una chica joven desconocida)","literal":"chica guapa","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"tratamiento","uso":"Normal con meseras y vendedoras; no es coqueteo. Mejor solo en tiendas y restaurantes: a algunas personas les incomoda.","libro":"服务员","estado":"borrador-ia"}
{"id":"c024","hanzi":"买单","pinyin":"mǎidān","pinyin_habla":"máidān","es":"La cuenta, por favor","literal":"comprar la nota","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"situacional","uso":"服务员，买单！ Viene del cantonés 埋单; en el norte 结账 es igual de común.","libro":"结账","estado":"borrador-ia"}
{"id":"c025","hanzi":"加个微信吧","pinyin":"jiā ge Wēixìn ba","pinyin_habla":"jiā ge Wēixìn ba","es":"Agreguémonos en WeChat","literal":"añadamos un WeChat","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"situacional","uso":"La forma normal de pedir el contacto, en lo social y en el trabajo.","libro":"可以给我你的联系方式吗","estado":"borrador-ia"}
{"id":"c026","hanzi":"得嘞","pinyin":"dé lei","pinyin_habla":"dé lei","es":"¡Hecho! / ¡Va!","literal":"listo (pekinés)","nivel":2,"registro":"coloquial","region":"norte-pekin","vigencia":"estable","funcion":"acuerdo","uso":"Muy pekinés; típico de taxistas y vendedores. Fuera del norte suena a imitación.","libro":"好的","estado":"borrador-ia"}
```
