# Feature Specification: v0.1 — Estudio diario de HSK 1 en mi teléfono

**Feature Branch**: `001-mvp`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "v0.1 de Mandarín de Calle según docs/spec-input.md (prompt
v3.1): estudiar HSK 1 cada día en el teléfono Android y en la web, sin conexión, con
fichas, repaso espaciado, ritmos, sesión diaria, audio pregrabado, grabarse y escucharse,
temas claro y oscuro, exportar e importar, constancia semanal, plan 'si… entonces…',
sellos simples, sonidos y vibración, y actualizaciones automáticas."

**Contexto**: Esta spec cubre solo la **v0.1**. El producto completo (v0.2–v1.0) está en
docs/spec-input.md. Los IDs `RF-xx` / `RNF-xx` siguen la numeración de ese documento para
mantener la trazabilidad; los requisitos nuevos de esta spec usan `RF-01.x`, etc.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sesión diaria sin conexión (Priority: P1)

Abro la app cada día y tengo lista una sesión hecha a mi medida: repaso lo que toca,
aprendo algunos ítems nuevos de HSK 1 y practico decirlos. Escucho cada ítem con su
audio, respondo, y la app programa el siguiente repaso según lo bien que lo recordé.
Todo funciona aunque esté en modo avión.

**Why this priority**: Es el corazón del producto. Si solo existiera esto, ya serviría
para aprender a diario.

**Independent Test**: Instalar la app, activar el modo avión, completar una sesión
entera y comprobar que al día siguiente aparecen los repasos correctos.

**Acceptance Scenarios**:

1. **Given** el ritmo Estándar y 10 ítems nuevos disponibles, **When** abro la sesión
   del día, **Then** la sesión tiene ≈ 50 % repasos, ≈ 20 % ítems nuevos y ≈ 30 %
   actividades de producción (± 10 % en número de actividades).
2. **Given** el teléfono sin conexión, **When** completo la sesión, **Then** todas las
   actividades, audios y el guardado del progreso funcionan y ningún mensaje de error
   bloquea el estudio.
3. **Given** un ítem que respondí como "difícil", **When** termina la sesión, **Then** su
   próximo repaso queda programado antes que el de un ítem que respondí como "fácil".
4. **Given** que hoy no tengo repasos ni ítems nuevos, **When** abro la app, **Then** veo
   "Hoy está todo al día" y una actividad opcional de escucha.
5. **Given** que dejé la sesión a medias, **When** vuelvo a abrir la app, **Then** puedo
   continuar donde la dejé sin perder lo respondido.

---

### User Story 2 - Ficha de ítem con audio y pinyin a mi medida (Priority: P1)

Cada palabra o chunk tiene su ficha: hanzi, pinyin, audio, traducción natural y literal,
nota de uso, etiquetas (registro, región, vigencia, nivel, estado de revisión), un
ejemplo con audio y su equivalente "de libro" si existe. Elijo si el pinyin se ve
siempre, se desvanece o no se ve nunca.

**Why this priority**: Sin fichas fiables no hay nada que repasar.

**Independent Test**: Abrir 10 fichas al azar y comprobar que todas tienen sus campos,
su audio suena y el modo de pinyin se respeta.

**Acceptance Scenarios**:

1. **Given** el modo de pinyin "siempre", **When** veo un ítem, **Then** el pinyin
   aparece sobre cada carácter, con los cambios de tono del habla real marcados aparte
   del pinyin de diccionario.
2. **Given** el modo "desvanecido", **When** un ítem ha sido recordado con éxito
   ≥ 3 veces, **Then** su pinyin aparece atenuado y se muestra completo al tocarlo.
3. **Given** el modo "nunca", **When** veo un ítem, **Then** el pinyin solo aparece al
   tocar "mostrar pinyin".
4. **Given** un ítem en estado `revisado-ia`, **When** abro su ficha, **Then** veo un
   aviso visible: "Contenido revisado por IA, pendiente de revisión nativa".
5. **Given** cualquier ficha, **When** toco el botón de audio, **Then** suena en menos
   de medio segundo y la app indica que la voz es sintética (en la ficha o en Ajustes).

---

### User Story 3 - Elegir mi ritmo y ver mi fecha estimada (Priority: P2)

Al empezar (y cuando quiera) elijo un ritmo: Relajado, Estándar o Intensivo. La app me
dice cuántos minutos al día supone y cuándo terminaría HSK 1 y HSK 4 a ese ritmo.

**Why this priority**: El control del ritmo es un principio del producto (IX), pero la
sesión funciona con un ritmo por defecto.

**Independent Test**: Cambiar de ritmo y comprobar que cambian los ítems nuevos de la
sesión siguiente y la fecha estimada.

**Acceptance Scenarios**:

1. **Given** el ritmo Estándar, **When** cambio a Relajado, **Then** la siguiente sesión
   ofrece 5 ítems nuevos y la fecha estimada se recalcula al momento.
2. **Given** muchos repasos acumulados, **When** se genera la sesión, **Then** la app
   limita los ítems nuevos para que la sesión no supere el tiempo del ritmo en más de
   un 20 % (sin avalanchas).

---

### User Story 4 - Empezar desde cero (Priority: P2)

La primera vez, la app me pregunta si empiezo de cero. Si digo que no, me hace una
prueba corta de 30 ítems de HSK 1 y marca como conocidos los que acierte. Después me
ayuda a decidir cuándo y dónde estudiaré ("después de ___, en ___") y programa un
recordatorio.

**Why this priority**: Es la entrada al producto y el plan "si… entonces…" es la ayuda de
motivación con mejor evidencia (auditoria/03).

**Independent Test**: Instalar la app limpia, completar la bienvenida y comprobar que el
recordatorio llega a la hora elegida.

**Acceptance Scenarios**:

1. **Given** una instalación nueva, **When** respondo "empiezo de cero", **Then** la
   primera sesión empieza con ítems nuevos de HSK 1, sin prueba.
2. **Given** que respondo "ya sé algo", **When** completo la prueba de 30 ítems,
   **Then** los ítems acertados quedan como ya vistos y no aparecen como nuevos.
3. **Given** que elijo "después de almorzar, a las 14:00", **When** llega esa hora,
   **Then** recibo un recordatorio local, sin internet y con un texto sin culpa.
4. **Given** que el sistema no permite notificaciones, **When** termino la bienvenida,
   **Then** la app explica cómo activarlas y sigue funcionando sin ellas.
5. **Given** que ya completé la sesión de hoy, **When** llega la hora del recordatorio,
   **Then** no recibo el recordatorio ese día.

---

### User Story 5 - Grabarme y escucharme (Priority: P2)

En las actividades de producción, escucho el modelo, me grabo diciendo el ítem y
escucho mi grabación junto al modelo para compararlas. Luego evalúo yo mismo cómo me
salió.

**Why this priority**: Hablar es la mitad del objetivo. La curva de tono en vivo llega
en la v0.2; en la v0.1 basta comparar de oído.

**Independent Test**: Hacer 5 actividades de producción y comprobar que se graba, se
reproduce y se descarta la grabación al terminar.

**Acceptance Scenarios**:

1. **Given** una actividad de producción, **When** toco "grabar" y hablo, **Then** puedo
   reproducir mi voz y la del modelo, una tras otra, cuantas veces quiera.
2. **Given** que terminé la actividad, **When** paso a la siguiente, **Then** la
   grabación se descarta y no queda guardada (salvo que el usuario active guardarla).
3. **Given** que el usuario niega el permiso del micrófono, **When** llega una actividad
   de producción, **Then** la app la convierte en "repite en voz alta y evalúate", sin
   bloquear la sesión.
4. **Given** que estoy grabando, **When** ocurre un acierto u otro evento con sonido,
   **Then** no suena ningún sonido de interfaz ni vibra el teléfono.

---

### User Story 6 - Constancia semanal y sellos (Priority: P3)

Veo cuántas semanas he sido constante (una semana cuenta si estudio al menos N días;
N = 5 por defecto) y un mapa de calor del año. Las unidades son cortas (8–12 ítems) y
cada una estampa un sello de 北京 cuando la domino. Puedo ocultar todo esto.

**Why this priority**: Motiva, pero la app es útil sin ello.

**Independent Test**: Simular 3 semanas de uso con distintos días de estudio y comprobar
el conteo, el mapa de calor y los sellos.

**Acceptance Scenarios**:

1. **Given** N = 5, **When** estudio 5 días de una semana (lunes a domingo), **Then**
   esa semana cuenta como constante.
2. **Given** que estudio solo 3 días en una semana, **When** empieza la siguiente,
   **Then** la app muestra "Nueva semana" y el total de semanas constantes sin
   mensajes de pérdida ni contadores en rojo.
3. **Given** un día con solo 1 repaso hecho, **When** se cuenta la semana, **Then** ese
   día cuenta como estudiado.
4. **Given** una unidad con el 80 % de sus ítems recordados en un repaso posterior a su
   aprendizaje, **When** termina la sesión, **Then** se estampa su sello con su animación
   y sonido (salvo que estén desactivados).
5. **Given** que activo "ocultar constancia y sellos", **When** uso la app, **Then** no
   veo conteos de semanas, mapa de calor ni sellos.

---

### User Story 7 - Temas, sonidos y ajustes (Priority: P3)

Elijo tema Claro (月白), Oscuro (黛) o Automático; activo o desactivo sonidos, vibración,
jerga de internet y "reducir movimiento"; cambio la velocidad del audio, la retención
objetivo, los días mínimos por semana y la hora del recordatorio.

**Why this priority**: Comodidad y accesibilidad; la app funciona con los valores por
defecto.

**Independent Test**: Cambiar cada ajuste, cerrar la app, reabrirla y comprobar que se
mantiene y tiene efecto.

**Acceptance Scenarios**:

1. **Given** el tema Automático, **When** el sistema pasa a modo oscuro, **Then** la app
   cambia al tema 黛 al instante.
2. **Given** que elijo un tema, **When** reabro la app, **Then** se mantiene el tema
   elegido.
3. **Given** que desactivo la jerga de internet, **When** se genera la sesión, **Then**
   los ítems de jerga no aparecen, pero su progreso no se borra.
4. **Given** "reducir movimiento" activo, **When** ocurre una transición o un sello,
   **Then** se ve un fundido simple en lugar de la animación.
5. **Given** el modo silencio del teléfono, **When** acierto, **Then** no suena el
   sonido de interfaz (el audio de estudio sí suena si lo pido).

---

### User Story 8 - Respaldo de mi progreso (Priority: P3)

Exporto todo mi progreso a un archivo y lo puedo importar en otro dispositivo. La app me
recuerda cada semana hacer un respaldo.

**Why this priority**: Sin cuentas ni nube, perder el teléfono significa perder el
progreso (auditoria/01, A-23).

**Independent Test**: Exportar, desinstalar, reinstalar, importar y comprobar que el
progreso es idéntico.

**Acceptance Scenarios**:

1. **Given** progreso de 2 semanas, **When** exporto e importo en una instalación limpia,
   **Then** los repasos programados, los ajustes, la constancia y los sellos son iguales.
2. **Given** un archivo dañado, de otra app, de más de 20 MB o de una versión de formato
   más nueva que la app, **When** intento importarlo, **Then** la app lo rechaza con un
   mensaje claro que dice el motivo y no toca mis datos actuales.
3. **Given** un archivo de una versión de formato anterior, **When** lo importo,
   **Then** la app lo convierte al formato actual sin perder datos.
4. **Given** que pasan 7 días sin respaldo, **When** abro la app, **Then** veo un aviso
   discreto para exportar, que puedo posponer.

---

### User Story 9 - La app se actualiza sola (Priority: P3)

Cuando publico una corrección, la app la recibe sola: en Android sin reinstalar y en la
web con el aviso "Nueva versión lista, reiniciar". Sin conexión, sigue funcionando y me
dice si está al día o tiene una actualización pendiente.

**Why this priority**: Permite corregir errores de la v0.1 en mi teléfono sin reinstalar
(auditoria/01, A-04).

**Independent Test**: Publicar un cambio visible y comprobar que llega al teléfono y a
la web sin reinstalar.

**Acceptance Scenarios**:

1. **Given** una versión nueva publicada, **When** abro la app con conexión, **Then** se
   descarga en segundo plano y se aplica al reiniciar, sin perder datos.
2. **Given** la web abierta, **When** hay una versión nueva, **Then** veo "Nueva versión
   lista, reiniciar" y al aceptar se recarga con mis datos intactos.
3. **Given** que no hay conexión, **When** abro Ajustes, **Then** veo el estado "al día" o
   "actualización pendiente".

---

### Edge Cases

- ¿Qué pasa si vuelvo tras 3 semanas sin estudiar? → La sesión limita los repasos al
  tiempo del ritmo (+20 %) y reparte el resto en los días siguientes; nada de culpa.
- ¿Qué pasa si cambio la hora o la zona horaria del teléfono? → El "día" de estudio se
  calcula en la hora local del teléfono; un viaje no duplica ni borra días.
- ¿Qué pasa si se agota el espacio del teléfono? → La app avisa antes de guardar y nunca
  deja datos a medio escribir.
- ¿Qué pasa en la web si el navegador borra los datos? → La app pide almacenamiento
  persistente, recomienda instalarla en la pantalla de inicio (obligatorio en iPhone) y
  recuerda el respaldo.
- ¿Qué pasa si un audio falta o está dañado? → La ficha lo indica, la actividad se
  convierte en una de lectura y la sesión continúa.
- ¿Qué pasa si respondo muy rápido o al azar? → No hay premios por volumen; el repaso se
  programa solo según mi respuesta.
- ¿Qué pasa si una llamada interrumpe una grabación? → La grabación se cancela y puedo
  repetirla.
- ¿Qué pasa si empiezo la sesión a las 23:50 y la termino a las 00:10? → Cuenta para el
  día en que la empecé; la sesión del día nuevo se genera aparte.
- ¿Qué pasa si atraso la hora del teléfono? → Ningún repaso se borra ni se adelanta;
  la app usa la fecha más reciente que conoce para evitar días duplicados.
- ¿Qué pasa si la app se cierra de golpe mientras guarda una respuesta? → Al reabrir,
  la respuesta está guardada completa o no está; nunca a medias.
- ¿Qué pasa si el usuario usa letra grande en el sistema (hasta 200 %)? → Los textos se
  adaptan sin cortarse ni taparse.

## Requirements *(mandatory)*

### Functional Requirements

**Sesión y repaso**
- **RF-05**: El sistema DEBE programar los repasos con un algoritmo de repetición
  espaciada (FSRS) con retención objetivo del 90 % (ajustable entre 80 % y 95 %), con
  **una tarjeta por ítem** y el tipo de ejercicio elegido en cada repaso: audio →
  significado, significado → decirlo, hanzi → lectura, completar el chunk.
- **RF-06**: El sistema DEBE generar una sesión diaria con ≈ 50 % repasos, 20 % nuevos y
  30 % producción (± 10 % en número de actividades), donde escuchar y hablar sumen ≈ 65 %
  de las actividades.
- **RF-06.1**: La sesión NO DEBE superar en más de un 20 % el tiempo del ritmo elegido;
  si hay demasiados repasos, se reducen primero los ítems nuevos.
- **RF-06.2**: El usuario DEBE poder pausar y retomar la sesión sin perder respuestas.

**Fichas y contenido**
- **RF-03**: Cada ficha DEBE mostrar hanzi, pinyin de diccionario, pinyin hablado (con
  todos los cambios de tono), audio, traducción natural y literal, nota de uso,
  etiquetas (registro, región, vigencia, nivel, estado), un ejemplo con audio y el
  equivalente "de libro" cuando exista. Pinyin en 3 modos: siempre / desvanecido / nunca.
- **RF-03.1**: El contenido de la v0.1 DEBE cubrir las 300 palabras de HSK 1 del temario
  2025 y ≈ 100 chunks de nivel 1, con proporción estándar/coloquial de 75/25 en la
  exposición, medida como el % de actividades con ítems coloquiales a lo largo de 7 días
  (± 10 %), porque una sola sesión es una muestra demasiado pequeña. La v0.1 se publica con **todo HSK 1 completo (≈ 400 ítems)**
  desde el primer día (decisión del usuario, 2026-12-13).
- **RF-03.2**: Todo ítem que no esté `verificado-nativo` DEBE mostrar un aviso visible
  de su estado. En la v0.1 no hay revisor nativo: el contenido se publica como
  `revisado-ia` (borrador revisado por un segundo modelo y validado por esquema), con
  aviso visible (decisión del usuario, 2026-12-13). Si más adelante aparece un revisor,
  los ítems pasan a `verificado-nativo` uno a uno.
- **RF-03.3**: Cada ítem DEBE llevar fuente y licencia, y la app DEBE tener una pantalla
  de créditos y licencias.

**Ritmo e inicio**
- **RF-02**: El usuario DEBE poder elegir o cambiar entre Relajado (5 nuevos/día),
  Estándar (10) e Intensivo (20), y ver al momento su fecha estimada para terminar HSK 1
  y HSK 4. (El ritmo Personalizado llega en la v0.2.)
- **RF-01**: En el primer uso, el sistema DEBE preguntar "¿empiezas de cero?"; si no, DEBE
  ofrecer una prueba de 30 ítems de HSK 1 y marcar como vistos los acertados.
- **RF-18**: En el primer uso, el sistema DEBE ayudar a crear un plan "después de ___, en
  ___" y programar un recordatorio local diario a la hora elegida, con textos sin culpa.

**Producción oral**
- **RF-07a**: En las actividades de producción, el usuario DEBE poder grabarse,
  reproducir su grabación y la del modelo, y autoevaluarse.
- **RF-07a.1**: Las grabaciones DEBEN descartarse al terminar la actividad por defecto.
- **RF-07a.2**: Sin permiso de micrófono, la actividad DEBE degradarse a "repite en voz
  alta y evalúate".

**Motivación**
- **RF-15**: El sistema DEBE contar "semanas constantes" (≥ N días estudiados de lunes a
  domingo; N ajustable de 1 a 7, por defecto 5; un día cuenta con ≥ 1 repaso o ≥ 2
  minutos), mostrar un mapa de calor y no mostrar nunca mensajes de pérdida.
- **RF-14**: Las unidades DEBEN tener 8–12 ítems. El sello cuadrado de una unidad se
  estampa cuando el 80 % de sus ítems se recuerdan en un repaso posterior al aprendizaje;
  antes se ve "en curso" con progreso. El primer sello aparece medio estampado. En la
  v0.1 se muestran los sellos de 北京 en una lista (el mapa llega en la v0.2).
- **RF-19**: El usuario DEBE poder ocultar la constancia y los sellos.
- **RF-10**: El progreso DEBE mostrarse de forma informativa, sin XP: ítems que reconozco
  de oído, minutos hablados y frases que diría en la calle.

**Ajustes, temas y sonido**
- **RF-16**: Temas Claro (月白), Oscuro (黛) y Automático; el cambio DEBE ser instantáneo
  y recordarse.
- **RF-11**: Ajustes: ritmo, jerga de internet (suspende sin borrar), pinyin, velocidad
  de audio, voz, retención, tema, reducir movimiento, sonidos, vibración, días mínimos por
  semana, ocultar constancia y hora del recordatorio.
- **RF-11.2**: El audio de estudio DEBE existir en 4 voces sintéticas (2 de mujer y 2 de
  hombre) y el estudiante DEBE poder elegir una en Ajustes, con una muestra para
  escucharla. El cambio vale desde el siguiente audio. Si un audio no existe en la voz
  elegida, suena la voz por defecto. (Cambio del 2026-12-15, pedido por el usuario para
  probar las voces en el teléfono; ver la bitácora.)
- **RF-11.1**: Los sonidos y vibraciones de interfaz DEBEN seguir la tabla de
  docs/design-system.md, respetar el modo silencio y callar mientras se graba o suena
  audio de estudio.

**Datos y actualizaciones**
- **RF-12**: El usuario DEBE poder exportar e importar todo su progreso en un archivo
  JSON con número de versión de formato; una importación inválida no DEBE modificar los
  datos actuales. Los archivos de versiones anteriores se convierten; los de versiones
  más nuevas o de más de 20 MB se rechazan con su motivo.
- **RF-18.1**: No se envía el recordatorio si la sesión del día ya está completa.
- **RF-20**: El sistema DEBE recordar, cada 7 días sin respaldo, exportar el progreso.
- **RF-17a**: La app DEBE actualizarse sola: en Android sin reinstalar y en la web con el
  aviso "Nueva versión lista, reiniciar".
- **RF-17c**: Sin conexión, todo el estudio DEBE funcionar y la app DEBE mostrar si está
  al día o tiene una actualización pendiente.

### Non-Functional Requirements

- **RNF-01**: La app DEBE funcionar instalada en Android (APK fuera de tienda) y como web
  instalable; en iPhone se pide instalar en la pantalla de inicio.
- **RNF-02**: Audio y fuentes de HSK 1 DEBEN estar disponibles sin conexión tras la
  primera instalación.
- **RNF-03**: En el teléfono del usuario: la app se abre en < 2 s desde la segunda
  apertura; el audio empieza en < 0,5 s; las animaciones se ven fluidas (60 fps).
- **RNF-05**: Ningún secreto en la app.
- **RNF-06**: Las fuentes chinas se recortan a los caracteres usados y se renombran
  cuando su licencia lo exige.
- **RNF-07**: Los datos de la web DEBEN sobrevivir a recargar y cerrar el navegador.
- **RNF-08**: La clave de firma de Android DEBE respaldarse en 2 lugares, y existe una
  guía para instalar el APK.
- **RNF-09**: Ningún sonido ni vibración de interfaz mientras se graba o suena audio de
  estudio; cada sonido < 300 ms; conjunto < 200 KB.
- **RNF-10**: Contraste ≥ 4,5:1 en texto y ≥ 3:1 en gráficos que informan, en ambos
  temas; los tonos nunca solo con color; ninguna información solo por sonido.
- **RNF-11 (fiabilidad)**: Cada respuesta se guarda en el momento de responder y de forma
  atómica: tras un cierre inesperado, ningún dato queda a medias ni se pierde más que la
  respuesta en curso.
- **RNF-12 (seguridad)**: Los archivos importados se tratan como no confiables: se
  validan contra el esquema y el límite de tamaño antes de leerlos, y su contenido nunca
  se ejecuta ni se muestra como formato enriquecido.
- **RNF-13 (accesibilidad)**: Objetivos de toque ≥ 48 dp; todo control tiene una
  etiqueta para el lector de pantalla; la interfaz soporta letra del sistema al 200 %
  sin cortar textos.
- **RNF-14 (calidad)**: Cada RF y RNF de esta spec tiene al menos una prueba trazable,
  según docs/estrategia-pruebas.md (niveles, técnicas y criterios de salida).

### Key Entities *(include if feature involves data)*

- **Estudiante**: la persona que aprende (`learner_id`), con sus ajustes, ritmo, plan
  "si… entonces…" y fecha de último respaldo.
- **Ítem**: una palabra o chunk, con hanzi, pinyin de diccionario y hablado,
  traducciones, nota de uso, etiquetas, estado de revisión, fuente, licencia, audio y
  ejemplos. Pertenece a un nivel y a una unidad.
- **Unidad**: grupo de 8–12 ítems de un nivel, con su sello y su estado
  (por venir / en curso / estampado).
- **Tarjeta de repaso**: el estado de memoria de un ítem para un estudiante (cuándo toca,
  cuán estable es) — una por ítem.
- **Respuesta**: cada intento en una actividad, con tipo de ejercicio, resultado y fecha.
- **Sesión**: el conjunto de actividades de un día, con su composición y su avance.
- **Día de estudio / Semana**: registro de actividad diaria y si la semana fue constante.
- **Paquete de contenido**: versión del contenido instalado, con su lista de archivos.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El usuario puede completar una sesión de ritmo Estándar en 20–30 minutos,
  con el teléfono en modo avión, sin ningún bloqueo.
- **SC-002**: El 100 % de las actividades del núcleo (repaso, audio, grabarse,
  progreso, ajustes, exportar) funcionan sin conexión.
- **SC-003**: Tras 4 semanas de uso real, el usuario ha estudiado al menos 4 de 5 días
  por semana en 3 de las 4 semanas (medido con la propia constancia de la app). Es una
  métrica de resultado del producto: se mide después de entregar, no bloquea la entrega.
- **SC-004**: Exportar e importar en una instalación limpia reproduce el 100 % del
  progreso (repasos programados, ajustes, semanas y sellos).
- **SC-005**: Ninguna pantalla presenta problemas de contraste o legibilidad en
  ninguno de los dos temas (revisión con capturas de cada pantalla en claro y oscuro).
- **SC-006**: Una corrección publicada llega al teléfono y a la web en menos de 24 h sin
  reinstalar.
- **SC-007**: El 100 % de los ítems de HSK 1 pasan la validación del esquema y la
  revisión por un segundo modelo antes de publicar la v0.1, y ningún ítem se muestra sin
  su aviso de estado.
- **SC-008**: La versión se entrega con 0 defectos críticos o altos abiertos, el 100 %
  de los RF/RNF con al menos una prueba en verde y la lista de aceptación del usuario
  completada en su teléfono.

## Assumptions

- Un solo estudiante, adulto, hispanohablante de Perú, que empieza de cero; interfaz en
  español latinoamericano neutro.
- Dispositivo principal: el teléfono Android del usuario; la web se usa en el PC y,
  opcionalmente, en iPhone instalada en la pantalla de inicio.
- Sin cuentas ni sincronización en la v0.1; el respaldo es manual (exportar/importar).
- El audio es sintético, generado una vez con TTS locales y libres (Kokoro y MeloTTS),
  en 4 voces a elegir (RF-11.2).
- La semana va de lunes a domingo en la hora local del teléfono.
- Valores por defecto: ritmo Estándar; N = 5 días por semana; un día cuenta con ≥ 1
  repaso o ≥ 2 minutos; sello al 80 % recordado; prueba inicial de 30 ítems; pinyin
  "siempre" al empezar; sonidos y vibración activados; jerga activada.
- La autoevaluación en producción usa 4 respuestas (otra vez / difícil / bien / fácil).
- Fuera de alcance de la v0.1 (llegan después): curva de tono en vivo, puntuación de
  pronunciación, "Libro vs. calle", trazos, mapa de sellos, sellos sorpresa, reparar
  día, ritmo personalizado, vacaciones, diagnóstico adaptativo, roleplay, "Léelo en la
  calle", cuentas.
- La v0.1 incluye una prueba técnica de un día de la curva de tono en el teléfono real,
  cuyo resultado se registra en docs/bitacora.md y no forma parte de la app publicada.
