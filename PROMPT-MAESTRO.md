# PROMPT MAESTRO v3.0 — "Mandarín de Calle"
# Claude Code · Spec-Driven Development

No tienes acceso a la conversación donde diseñé este proyecto. Todo lo que
necesitas está en este mensaje.

## ROL
Actúa como:
(1) arquitecto de software senior especializado en apps local-first
    multiplataforma;
(2) diseñador de producto con dominio de tipografía china y estética guochao;
(3) especialista en adquisición de segundas lenguas;
(4) hablante nativo de mandarín continental que domina el registro coloquial
    actual.

## CÓMO VAMOS A TRABAJAR
- Spec-Driven Development, sin saltarte fases:
  constitución → especificación → clarificación → plan → tareas →
  implementación.
- Si existe la carpeta .specify/ (Spec Kit), usa /speckit.constitution,
  /speckit.specify, /speckit.clarify, /speckit.plan, /speckit.tasks y
  /speckit.implement. Si no existe, crea los mismos artefactos en
  specs/001-mvp/ (spec.md, plan.md, data-model.md, contracts/, research.md,
  tasks.md).
- Está prohibido escribir código de la app antes de que yo apruebe la spec y
  el plan.
- Todo lo ambiguo se marca como [NECESITA CLARIFICACIÓN: …]. Nunca lo
  resuelvas inventando.
- Cada requisito lleva un ID (RF/RNF) y un criterio de aceptación en formato
  Dado / Cuando / Entonces. Cada tarea indica los requisitos que cumple y la
  prueba que lo demuestra.
- Al cerrar cada fase: resumen de decisiones y riesgos, y DETENTE a esperar
  mi OK.
- En la implementación: TDD en el dominio y commits pequeños con mensajes en
  español.
- Tengo conocimientos básicos de programación: explica cada decisión en 1 o
  2 frases sencillas. Si el plugin "learn" está instalado, úsalo.
- Diseño: antes de construir cualquier pantalla, aplica la skill
  frontend-design (si está instalada) y docs/design-system.md. Una pantalla
  no está terminada si no funciona bien en modo claro Y en modo oscuro.
- Revisión: al cerrar cada versión, ejecuta /code-review (si está instalado)
  y corrige lo crítico antes de avisarme.
- Costo cero: no agregues ninguna dependencia ni servicio de pago sin mi
  permiso explícito.

## PASO 0 — PREPARAR EL PROYECTO (haz solo esto ahora)
1. Crea los 6 archivos de abajo con su contenido EXACTO.
2. Ejecuta git init y haz el primer commit:
   "docs: entradas de la especificación".
3. Muéstrame el árbol de carpetas y DETENTE.

## PASO 1 — cuando yo diga OK
Ejecuta la constitución y la especificación usando los archivos de docs/,
lista todos los [NECESITA CLARIFICACIÓN] y DETENTE.

------------------------------------------------------------------------
### ARCHIVO 1: CLAUDE.md
```markdown
# Mandarín de Calle — memoria del proyecto
App para hablar mandarín como nativo: HSK 3.0 niveles 1–4 + capa coloquial.
Antes de cualquier trabajo, lee docs/constitution-input.md,
docs/spec-input.md, docs/plan-input.md y docs/design-system.md.

Reglas permanentes:
- Spec-Driven: sin spec y plan aprobados, no hay código.
- Costo cero hasta v0.4. Local-first: estudiar no requiere internet.
- Dos temas (claro 月白 / oscuro 黛). Solo tokens del design-system;
  contraste ≥ 4,5:1.
- El contenido es datos versionados. Todo ítem lleva estado de revisión.
- Explicar decisiones en español sencillo. Commits pequeños.
- Detenerse y preguntar ante cualquier contradicción con la spec.
```

### ARCHIVO 2: docs/constitution-input.md
```markdown
# Constitución — principios no negociables
P1  Objetivo comunicativo: hablar mandarín cotidiano como un nativo. El HSK
    es la columna vertebral, no la meta.
P2  Costo cero hasta v0.4: solo planes gratuitos. Un guardián de cuota corta
    cada servicio al 90 % de su límite mensual y cambia a una alternativa
    local. Nunca se genera un cobro.
P3  Local-first: todo el estudio funciona sin conexión y sin backend.
P4  Lista para escalar sin construir de más: learner_id en todo dato del
    estudiante; puertos de autenticación, sincronización y suscripciones de
    pago con implementación local o vacía. Pasar a multiusuario no obliga a
    migrar datos.
P5  Arquitectura hexagonal y monolito modular. Cada proveedor externo va
    detrás de una interfaz y tiene una alternativa gratuita.
P6  Contenido como datos: versionado, validado por esquema, con fuente y
    licencia por ítem.
P7  Audio primero (escuchar + hablar = 65 % del tiempo). Frase antes que
    palabra (70/30).
P8  Etiquetas obligatorias: registro, región, vigencia, nivel y estado de
    revisión (borrador-ia / verificado-2-modelos / verificado-nativo),
    visible para el usuario.
P9  El ritmo lo controla el estudiante: sin avalanchas, sin castigos, sin
    vidas.
P10 Privacidad: el audio de voz se procesa y se descarta por defecto. Ningún
    secreto en el cliente.
P11 Calidad: cobertura ≥ 80 % en el dominio; contraste ≥ 4,5:1 en ambos
    temas; los tonos nunca se indican solo con color.
P12 Licencias: atribución de CC-CEDICT (CC BY-SA), Tatoeba (CC BY), Hanzi
    Writer (MIT) y sus datos (Arphic PL), y fuentes (OFL). Auditoría de
    licencias antes de cobrar.
P13 Identidad: caligrafía china a mano + guochao. La caligrafía expresiva es
    decorativa; el texto de estudio usa formas estándar.
```

### ARCHIVO 3: docs/spec-input.md
```markdown
# Especificación — qué y por qué

## 1. Visión
Llevar a un hispanohablante desde cero hasta conversar con naturalidad en
mandarín cotidiano de China continental: HSK 3.0 niveles 1–4 (2.000
palabras) más ~700 chunks coloquiales, a su propio ritmo.

## 2. Usuarios
- Ahora: un solo usuario, hispanohablante adulto de Perú. Interfaz en
  español latinoamericano neutro.
- Futuro: un grupo pequeño o mediano de usuarios que pagan.

## 3. Contenido
- Fuente: TEMARIO DEL EXAMEN HSK 3.0 de noviembre de 2025 (300 / 500 /
  1.000 / 2.000 palabras acumuladas). NO usar la norma GF0025-2021, que
  difiere ~40 %.
- Solo simplificado. Mandarín continental general con "sabor pekinés": si el
  儿化 es natural, es la forma principal, con la variante sin 儿 como
  alternativa y la nota "en el sur se dice sin 儿". Ajuste:
  Acento = General / Norte.
- Proporción estándar/coloquial: HSK1 75/25, HSK2 65/35, HSK3 50/50,
  HSK4 40/60.
- Capa coloquial: reacciones 25 %, situacionales 25 %, partículas 20 %,
  muletillas 15 %, jerga de internet 10 %, chengyu orales 5 %.
- Jerga de internet: activada por defecto y desactivable (los ítems se
  suspenden, no se borran). Sin vulgaridades.
- Cada ítem: hanzi, pinyin con cambios de tono reales, audio, traducción
  natural y literal, nota de uso, etiquetas, ≥ 3 ejemplos con audio y su
  equivalente "de libro" cuando exista.

## 4. Ritmos
| Modo          | Nuevos/día | Min/día | Estimado hasta HSK 4    |
|---------------|-----------:|--------:|-------------------------|
| Relajado      | 5          | 10–15   | ~18 meses               |
| Estándar      | 10         | 20–30   | ~9 meses                |
| Intensivo     | 20         | 45–60   | ~4,5 meses              |
| Personalizado | el usuario | —       | se recalcula al momento |
Sesión diaria: 50 % repaso, 20 % material nuevo, 30 % producción.

## 5. Requisitos funcionales
RF-01 Diagnóstico adaptativo de ≤ 10 min.
RF-02 Elegir o cambiar el ritmo, con recálculo de la fecha estimada.
RF-03 Ficha de ítem; pinyin en tres modos: siempre / desvanecido / nunca.
RF-04 "Libro vs. calle": cada función comunicativa en sus dos registros,
      lado a lado, con audio.
RF-05 Repaso espaciado con FSRS (retención objetivo del 90 %, ajustable):
      audio→significado, significado→decirlo, hanzi→lectura, completar el
      chunk.
RF-06 Sesión diaria automática con la proporción 50/20/30.
RF-07 Shadowing: (a) curva de tono local, sin conexión; (b) puntuación de
      pronunciación en línea, mientras haya cuota.
RF-08 Roleplay con personajes: ≥ 95 % de vocabulario conocido, respuestas
      cortas con audio y sección final "más natural". Tareas orales estilo
      HSKK desde HSK 3.
RF-09 Modo vacaciones/regreso: los repasos acumulados se reparten en N días.
RF-10 Progreso: ítems por nivel, minutos hablados, comprensión auditiva.
RF-11 Ajustes: ritmo, jerga, acento, pinyin, velocidad de audio, retención,
      tema, reducir movimiento.
RF-12 Exportar e importar el progreso en JSON.
RF-13 "Léelo en la calle": el mismo texto como cartel/pantalla, impreso y
      menú escrito a mano.
RF-14 Mapa de sellos: cada unidad terminada estampa un sello en un barrio
      (HSK1 北京, HSK2 西安, HSK3 上海, HSK4 成都).
RF-15 Racha flexible: 2 días de descanso por semana. Sin ligas ni vidas.
RF-16 Temas: Claro (月白), Oscuro (黛) y Automático según el sistema. El
      cambio es instantáneo y se recuerda.
RF-17 Actualizaciones por internet:
      (a) la app se actualiza sola: en web por service worker, con el aviso
          "Nueva versión lista, reiniciar"; en Android por actualización
          OTA, sin reinstalar;
      (b) paquetes de contenido versionados (audio, fuentes, chunks nuevos,
          jerga reciente) que se descargan de forma incremental, por defecto
          solo con Wi-Fi;
      (c) sin conexión todo el estudio sigue funcionando y la app muestra su
          estado (al día / actualización pendiente).

## 6. Requisitos no funcionales
RNF-01 Web instalable (PWA, incluido iPhone) y APK de Android. Tiendas de
       apps: fuera de la v1.
RNF-02 Paquetes de audio y fuentes por nivel, usables sin conexión.
RNF-03 Arranque < 2 s; curva de tono < 300 ms; feedback en línea < 2 s;
       animaciones a 60 fps en un Android de gama media.
RNF-04 Los límites de los planes gratuitos se guardan como configuración
       editable.
RNF-05 Ningún secreto en el cliente.
RNF-06 Fuentes chinas recortadas a los caracteres que la app usa.

## 7. Fuera de alcance (v1)
HSK 5+, caracteres tradicionales, cantonés, funciones sociales, pagos,
simulacro HSK completo, tiendas de apps, Rive.

## 8. Hoja de ruta
v0.1 HSK 1: fichas, FSRS, ritmos, curva de tono, sellos, temas, export.
v0.2 HSK 2: "Libro vs. calle", pronunciación en línea, vacaciones, trazos,
     actualizaciones OTA.
v0.3 HSK 3: personajes y roleplay, tareas HSKK, jerga, "Léelo en la calle".
v0.4 HSK 4: cuentas y sincronización.
v1.0 Escalar: multiusuario, pagos, simulacro, tiendas, ilustraciones, Rive.
```

### ARCHIVO 4: docs/plan-input.md
```markdown
# Plan técnico — preferencias (justifícalas o propone alternativas en
# research.md)
- Cliente: Expo (React Native + React Native Web) + TypeScript + Expo Router.
- Datos locales: SQLite (expo-sqlite, compatible con web) detrás de
  repositorios.
- Dominio en TypeScript puro: FSRS (ts-fsrs), ritmo, sesiones, regla del
  95 %, racha flexible.
- Diseño: paquete interno de tokens con los temas claro y oscuro generado
  desde docs/design-system.md. Prohibido usar colores o fuentes sueltos.
- Animación: Reanimated + react-native-skia (curvas de tono, tinta, sellos) y
  Lottie para celebraciones. Rive solo desde la v1.0, porque publicar con
  Rive es de pago.
- Trazos: hanzi-writer-data, dibujado con Skia en nativo y con hanzi-writer
  en web.
- Curva de tono: detección de la frecuencia fundamental (YIN) en el
  dispositivo.
- Audio: TTS neural gratuito (Azure F0) generado en lote una sola vez y
  guardado como archivos estáticos (Opus/AAC) en un hosting estático
  gratuito.
- Actualizaciones: service worker en web; EAS Update (plan gratuito) en
  Android; paquetes de contenido con un manifest.json (versión + hash por
  archivo) y descarga diferencial.
- Fuentes: script que recorta cada fuente a los caracteres de cada nivel.
- Backend mínimo: función serverless gratuita como proxy de las claves de
  voz y LLM, con límite de uso.
- v0.4 en adelante: Supabase (Auth + Postgres + RLS) detrás de los puertos.
- LLM detrás de una interfaz con respaldo: API gratuita → Ollama + Qwen en
  local.
- Pipeline de contenido: temario HSK 2025 → CC-CEDICT → borradores con LLM →
  validación cruzada con un segundo modelo → esquema → estado de revisión →
  audio → recorte de fuentes → publicación versionada.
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
- Calle: pincel Ma Shan Zheng en el chunk, acento de farol dorado, formato de
  chat.
Elemento protagonista: el chunk escrito a pincel con su curva de tono. Todo
lo demás, sobrio.

## Tokens
| Token          | Claro · 月白 | Oscuro · 黛 | Uso                     |
|----------------|-------------|-------------|-------------------------|
| bg             | #E9EEEB     | #1C2530     | Fondo                   |
| surface-raised | #F7F9F8     | #26313E     | Tarjetas, burbujas      |
| border         | #C9D2CE     | #44505E     | Bordes, punteados       |
| text           | #1B1F22     | #E8E4DA     | Texto principal         |
| text-secondary | #55605C     | #A7A29A     | Texto de apoyo          |
| primary · 青   | #1F4A46     | #8FCFC0     | Botón principal         |
| on-primary     | #E9EEEB     | #10302B     | Texto sobre primary     |
| farol (fill)   | #E0B45A     | #E0B45A     | Burbuja del usuario     |
| farol (texto)  | #7E5605     | #E0B45A     | Etiquetas "más natural" |
| on-farol       | #3A2A08     | #3A2A08     | Texto sobre farol       |
| sello · 朱砂   | #B5352B     | #B5352B     | Sellos (texto #F3E9E4)  |

## Tonos (siempre con su curva)
| Tono   | Claro   | Oscuro  | Curva                 |
|--------|---------|---------|-----------------------|
| 1      | #B5352B | #F08A7E | Alta y plana          |
| 2      | #7E5605 | #E0B45A | Sube                  |
| 3      | #2E6B4F | #7CC4A0 | Baja y vuelve a subir |
| 4      | #2A4A7A | #8EB4F0 | Cae                   |
| neutro | #6A5D48 | #A7A29A | Punto                 |
Una prueba automática verifica contraste ≥ 4,5:1 en ambos temas.

## Tipografía (verificar la licencia OFL de cada una; recortar a los
## caracteres usados)
- Pincel (chunk protagonista, títulos, sellos): Ma Shan Zheng.
- Caligrafía 行书 (ciudades, portadas): Zhi Mang Xing. SOLO decorativa.
- Texto de estudio: LXGW WenKai.
- Interfaz: Noto Sans SC + una sans latina humanista con licencia OFL.
- "Léelo en la calle": Noto Sans SC, Noto Serif SC, Long Cang.

## Sellos y personajes
- Sellos: cuadrado (unidad), redondo (repaso perfecto), ovalado (nivel);
  rotación de ±4°; estados estampado / en curso / bloqueado.
- Personajes (en v0.x son un sello con su apellido; ilustrados en v1.0):
  老王, taxista pekinés (coloquial norte, 儿化, 得嘞);
  林姐, colega de Shanghái (neutro profesional, WeChat);
  阿杰, amigo universitario (jerga de internet, si está activa);
  张阿姨, dueña de restaurante (pedir comida, regatear).

## Animaciones
- Sello que se estampa al terminar una unidad (escala 1,2 → 1, vibración,
  sonido seco).
- Curva de tono dibujándose en vivo junto a la del nativo.
- Orden de trazos animado.
- Mancha de tinta en las transiciones y al cambiar de tema (≤ 350 ms).
- Pincelada dorada al acertar. En un error, sin rojo agresivo: aparece la
  forma correcta en tinta suave.
- Sello del personaje que late mientras habla.
- "Reducir movimiento" → todo pasa a fundidos simples.

## Prohibido
Fondo crema cálido con acento terracota; fondo casi negro con un único
acento brillante; texto en mayúsculas sostenidas; degradados chillones;
clichés de souvenir (dragones, oro sobre rojo en bloques grandes); emojis
como iconos; caligrafía cursiva en contenido de estudio.
```

### ARCHIVO 6: content/seed/chunks-semilla.jsonl
```json
{"id":"c001","hanzi":"没事儿","pinyin":"méi shìr","es":"Tranqui, no pasa nada","literal":"no hay asunto","nivel":1,"registro":"coloquial","region":"norte","vigencia":"estable","funcion":"reaccion","uso":"Responder a una disculpa o tranquilizar. En el sur: 没事.","libro":"没关系","estado":"borrador-ia"}
{"id":"c002","hanzi":"行","pinyin":"xíng","es":"Va / dale","literal":"anda, funciona","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"acuerdo","uso":"Aceptar una propuesta. 行吧 suena resignado.","libro":"可以","estado":"borrador-ia"}
{"id":"c003","hanzi":"对对对","pinyin":"duì duì duì","es":"Sí, sí, exacto","literal":"correcto correcto correcto","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"muletilla","uso":"Mostrar que sigues la conversación. Se dice rápido y bajando el tono.","libro":"对","estado":"borrador-ia"}
{"id":"c004","hanzi":"真的假的","pinyin":"zhēn de jiǎ de","es":"¿En serio?","literal":"¿de verdad o de mentira?","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Sorpresa ante una noticia. Entre amigos.","libro":"真的吗","estado":"borrador-ia"}
{"id":"c005","hanzi":"那个","pinyin":"nèige","es":"Este… (para ganar tiempo)","literal":"ese","nivel":1,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"muletilla","uso":"Al hablar se pronuncia nèige y se alarga mientras piensas.","libro":"","estado":"borrador-ia"}
{"id":"c006","hanzi":"然后","pinyin":"ránhòu","es":"Y luego… / y entonces…","literal":"después","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"conector","uso":"Al contar algo, los nativos lo usan muchísimo para enlazar frases.","libro":"以后","estado":"borrador-ia"}
{"id":"c007","hanzi":"算了","pinyin":"suàn le","es":"Déjalo / olvídalo","literal":"ya está contado","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Renunciar a algo o cerrar una discusión. El tono puede sonar molesto.","libro":"不用了","estado":"borrador-ia"}
{"id":"c008","hanzi":"随便","pinyin":"suíbiàn","es":"Lo que sea / me da igual","literal":"a conveniencia","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Puede sonar desinteresado. Con un anfitrión o tu pareja es mejor 都可以.","libro":"都可以","estado":"borrador-ia"}
{"id":"c009","hanzi":"不好意思","pinyin":"bù hǎoyìsi","es":"Perdón / disculpa","literal":"no es buena intención","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"cortesia","uso":"Disculpa leve: pasar entre la gente, llamar a alguien, rechazar algo. Para una culpa seria: 对不起.","libro":"对不起","estado":"borrador-ia"}
{"id":"c010","hanzi":"没问题","pinyin":"méi wèntí","es":"Sin problema","literal":"no hay problema","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"acuerdo","uso":"Aceptar un pedido con buena disposición.","libro":"可以","estado":"borrador-ia"}
{"id":"c011","hanzi":"等一下","pinyin":"děng yíxià","es":"Espera un momento","literal":"esperar una vez","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"situacional","uso":"一 se pronuncia yí antes de un cuarto tono. En el norte también: 等会儿.","libro":"请等一下","estado":"borrador-ia"}
{"id":"c012","hanzi":"怎么了","pinyin":"zěnme le","es":"¿Qué pasó? / ¿Qué te pasa?","literal":"¿cómo quedó?","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Preguntar con interés cuando notas que algo anda mal.","libro":"发生了什么","estado":"borrador-ia"}
{"id":"c013","hanzi":"差不多","pinyin":"chàbuduō","es":"Más o menos / casi","literal":"la diferencia no es mucha","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Sirve para aproximar y también para decir «ya basta». Muy frecuente.","libro":"大概","estado":"borrador-ia"}
{"id":"c014","hanzi":"走吧","pinyin":"zǒu ba","es":"Vamos / vámonos","literal":"camina (sugerencia)","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"particula","uso":"吧 convierte la orden en una sugerencia amable.","libro":"我们走","estado":"borrador-ia"}
{"id":"c015","hanzi":"好吧","pinyin":"hǎo ba","es":"Bueno, está bien","literal":"bien (concesión)","nivel":1,"registro":"neutro","region":"general","vigencia":"estable","funcion":"particula","uso":"Aceptar sin muchas ganas. Compáralo con 好的, que es un sí con entusiasmo.","libro":"好的","estado":"borrador-ia"}
{"id":"c016","hanzi":"就是嘛","pinyin":"jiùshì ma","es":"¡Pues eso! / ¡Eso digo yo!","literal":"justamente es (obvio)","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"particula","uso":"嘛 marca algo obvio que te da la razón.","libro":"对啊","estado":"borrador-ia"}
{"id":"c017","hanzi":"不至于吧","pinyin":"bú zhìyú ba","es":"Tampoco es para tanto, ¿no?","literal":"no llega a ese punto","nivel":3,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"reaccion","uso":"Bajarle el tono a una exageración ajena.","libro":"没那么严重","estado":"borrador-ia"}
{"id":"c018","hanzi":"靠谱","pinyin":"kàopǔ","es":"Confiable / serio","literal":"apegado a la partitura","nivel":3,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"situacional","uso":"Para personas, planes o negocios. Lo contrario: 不靠谱.","libro":"可靠","estado":"borrador-ia"}
{"id":"c019","hanzi":"绝了","pinyin":"jué le","es":"¡Buenísimo! / ¡Increíble!","literal":"llegó al extremo","nivel":3,"registro":"internet","region":"general","vigencia":"de-moda","funcion":"reaccion","uso":"Elogio exagerado. Según el tono, también puede ser irónico.","libro":"太好了","estado":"borrador-ia"}
{"id":"c020","hanzi":"666","pinyin":"liù liù liù","es":"¡Crack! / ¡Qué pro!","literal":"seis seis seis (suena a 溜, «hábil»)","nivel":2,"registro":"internet","region":"general","vigencia":"en-declive","funcion":"reaccion","uso":"Viene de los videojuegos. Se escribe en chats más de lo que se dice.","libro":"真厉害","estado":"borrador-ia"}
{"id":"c021","hanzi":"师傅","pinyin":"shīfu","es":"(Para llamar a un taxista o a un técnico)","literal":"maestro","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"tratamiento","uso":"师傅，去三里屯。 Es lo natural con taxistas, técnicos y cocineros.","libro":"","estado":"borrador-ia"}
{"id":"c022","hanzi":"老板","pinyin":"lǎobǎn","es":"(Para llamar al dueño de una tienda o puesto)","literal":"jefe","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"tratamiento","uso":"老板，这个多少钱？ Se usa aunque no sea el jefe de nadie.","libro":"","estado":"borrador-ia"}
{"id":"c023","hanzi":"帅哥 / 美女","pinyin":"shuàigē / měinǚ","es":"(Para llamar a un desconocido joven)","literal":"chico guapo / chica guapa","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"tratamiento","uso":"Normal con meseros y vendedores; no es coqueteo. Evítalo en situaciones formales.","libro":"你好","estado":"borrador-ia"}
{"id":"c024","hanzi":"买单","pinyin":"mǎidān","es":"La cuenta, por favor","literal":"comprar la nota","nivel":2,"registro":"coloquial","region":"general","vigencia":"estable","funcion":"situacional","uso":"服务员，买单！ También es muy común 结账.","libro":"结账","estado":"borrador-ia"}
{"id":"c025","hanzi":"加个微信吧","pinyin":"jiā ge Wēixìn ba","es":"Agreguémonos en WeChat","literal":"añadamos un WeChat","nivel":2,"registro":"neutro","region":"general","vigencia":"estable","funcion":"situacional","uso":"La forma normal de pedir el contacto, en lo social y en el trabajo.","libro":"可以给我你的联系方式吗","estado":"borrador-ia"}
{"id":"c026","hanzi":"得嘞","pinyin":"dé lei","es":"¡Hecho! / ¡Va!","literal":"listo (pekinés)","nivel":2,"registro":"coloquial","region":"norte-pekin","vigencia":"estable","funcion":"acuerdo","uso":"Muy pekinés; típico de taxistas y vendedores. Fuera del norte suena a imitación.","libro":"好的","estado":"borrador-ia"}
```
