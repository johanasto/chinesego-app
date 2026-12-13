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
