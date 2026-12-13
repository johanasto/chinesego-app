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
