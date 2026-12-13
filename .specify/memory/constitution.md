# Mandarín de Calle Constitution

## Core Principles

### I. Objetivo comunicativo
El producto DEBE llevar al estudiante a hablar mandarín cotidiano de China continental
con naturalidad. El temario HSK es la columna vertebral del contenido, no la meta: cada
función nueva DEBE justificar cómo mejora la comprensión o la producción oral real.

### II. Costo cero hasta la v0.4
Solo se usan planes gratuitos que se topan sin cobrar. Está prohibido usar servicios que
exijan activar facturación o registrar una tarjeta sin permiso explícito del usuario.
Desde la v0.2, un guardián de cuota DEBE cortar cada servicio al 90 % de su límite, en la
ventana que use ese servicio (minuto, día o mes), y pasar a la alternativa local. El
sistema NUNCA genera un cobro.

### III. Local-first
El núcleo del estudio DEBE funcionar sin conexión y sin backend: repaso, audio,
grabarse, curva de tono, diálogos guionados y progreso. Las funciones en línea
(puntuación de pronunciación, roleplay con LLM) son extras: cuando no hay conexión o
cuota, DEBEN degradarse con un mensaje claro, sin bloquear el estudio.

### IV. Lista para escalar sin construir de más
Todo dato del estudiante DEBE llevar `learner_id`. La autenticación, la sincronización y
las suscripciones existen como puertos con una implementación local o vacía. Pasar a
multiusuario NO DEBE obligar a migrar los datos existentes.

### V. Arquitectura hexagonal y monolito modular
El dominio NO DEBE depender de la interfaz, del framework ni del almacenamiento. Cada
proveedor externo DEBE estar detrás de una interfaz y tener una alternativa gratuita o un
modo degradado documentado.
- Regla de dependencias: las dependencias apuntan siempre hacia el dominio
  (interfaz → aplicación → dominio ← adaptadores). Una prueba automática de
  arquitectura DEBE fallar si se rompe.
- Los módulos solo se comunican por su API pública; ningún módulo importa el interior
  de otro.
- Cada módulo tiene un dueño de sus datos; ningún otro módulo escribe en ellos.

### VI. Contenido como datos
El contenido DEBE estar versionado y validado por un esquema, con fuente y licencia por
ítem. Lo derivado de CC-CEDICT DEBE guardarse aparte, bajo CC BY-SA.

### VII. Audio primero
Escuchar y hablar DEBEN sumar ≈ 65 % de las actividades. Frase antes que palabra, en una
proporción 70/30.

### VIII. Etiquetas y honestidad del contenido
Cada ítem DEBE llevar registro, región, vigencia, nivel y estado de revisión
(`borrador-ia` / `revisado-ia` / `revisado-humano` / `verificado-nativo`), visibles para
el usuario. Mientras un ítem no esté `verificado-nativo`, la app DEBE indicarlo. Ningún
proceso automático puede marcar un ítem como `verificado-nativo`.

### IX. El ritmo lo controla el estudiante
Sin avalanchas de repasos, sin castigos, sin vidas, sin ligas, sin XP y sin mensajes de
miedo a perder. Toda mecánica de motivación DEBE ser informativa y desactivable.

### X. Privacidad
El audio de voz se procesa y se descarta por defecto. NO DEBE haber ningún secreto en el
cliente. NO se envían datos del estudiante a servicios gratuitos que usen las entradas
para entrenar o que permitan su lectura por personas.

### XI. Calidad verificable y pruebas según ISTQB
Las pruebas siguen los 7 principios del ISTQB (CTFL v4.0) y docs/estrategia-pruebas.md:
- Las pruebas muestran defectos, no prueban su ausencia; por eso se priorizan por
  **riesgo** (probabilidad × impacto) y la intensidad de prueba de cada área sale de ese
  análisis.
- Las pruebas exhaustivas son imposibles: los casos se diseñan con técnicas (clases de
  equivalencia, valores límite, tablas de decisión, transiciones de estado,
  combinatoria por pares y pruebas exploratorias), no al azar.
- Probar pronto: la spec, el plan y las tareas pasan una revisión estática antes de
  escribir código; en el dominio, la prueba se escribe antes que el código (TDD).
- Los defectos se agrupan: los módulos con más defectos reciben más pruebas.
- Paradoja del pesticida: la suite de regresión se revisa y amplía en cada versión.
- Las pruebas dependen del contexto: app local-first de un solo usuario, offline,
  multiplataforma y con contenido lingüístico.
- Falacia de la ausencia de errores: cada versión se valida también con el usuario en su
  teléfono (prueba de aceptación), no solo con pruebas automáticas.
Mínimos obligatorios:
- Cobertura ≥ 80 % de sentencias y ramas en el dominio; 100 % de los requisitos con al
  menos una prueba trazable (matriz de trazabilidad RF/RNF → prueba).
- Pruebas por niveles: componente, integración de componentes, sistema y aceptación.
- Contraste ≥ 4,5:1 en texto y ≥ 3:1 en elementos gráficos que informan, en ambos temas,
  comprobado por una prueba automática con una lista explícita de pares.
- Los tonos NUNCA se indican solo con color.
- Ninguna información llega solo por sonido o vibración.

### XII. Licencias
Se DEBEN atribuir CC-CEDICT (CC BY-SA 4.0), Tatoeba (frases CC BY 2.0 FR; su audio no se
usa), Hanzi Writer (MIT) y sus datos (Arphic PL, con el texto de la licencia incluido),
las fuentes (OFL 1.1; las recortadas se renombran si declaran nombres reservados), el
temario HSK (solo palabra y nivel, con atribución) y los sonidos de interfaz (CC0, propios
o generados por código). Antes de cobrar, se hace una auditoría de licencias.

### XIII. Identidad visual
Caligrafía china a mano + guochao, en un solo diseño con dos temas (claro 月白, oscuro 黛).
La caligrafía expresiva es decorativa: el texto de estudio DEBE usar siempre formas
estándar. Única excepción: el ejercicio "Léelo en la calle", cuyo objetivo es leer letra
de calle. Solo se usan los tokens de docs/design-system.md.

### XIV. Código limpio y decisiones registradas
- El código sigue docs/guia-arquitectura-y-codigo.md: nombres que revelan intención,
  funciones pequeñas con una sola responsabilidad, sin efectos ocultos, principios SOLID
  y sin duplicación de reglas de negocio.
- Los errores esperables se devuelven como valores tipados, no como excepciones sueltas;
  ningún error se ignora en silencio.
- Toda decisión de arquitectura relevante (librería, almacenamiento, estructura) se
  registra como ADR en docs/adr/ con contexto, opciones, decisión y consecuencias.
- El análisis estático (tipos estrictos, linter, reglas de arquitectura) DEBE pasar sin
  errores antes de cada commit.

## Restricciones de costo, privacidad y licencias

- Toda dependencia o servicio nuevo DEBE registrar su licencia y su plan gratuito vigente
  en la documentación del proyecto antes de añadirse.
- Los límites de los planes gratuitos se guardan como configuración editable, con su
  ventana (minuto, día o mes).
- El audio de estudio se genera una sola vez con un TTS local y libre. La app DEBE avisar
  de que la voz es sintética.
- Las claves de servicios externos solo viven en un proxy del lado del servidor, nunca en
  la app.
- Los datos del estudiante DEBEN poder exportarse e importarse en un formato abierto
  (JSON).

## Flujo de trabajo y puertas de calidad

- Spec-Driven Development sin saltar fases: constitución → especificación → clarificación
  → plan → tareas → implementación. No se escribe código de la app sin la spec y el plan
  aprobados por el usuario.
- Al cerrar cada fase: resumen de decisiones y riesgos, y parada hasta el OK del usuario.
- Cada requisito lleva un ID y un criterio Dado / Cuando / Entonces. Cada tarea cita los
  requisitos que cumple y la prueba que lo demuestra. Cada tarea cabe en una ventana de
  uso (≈ 1–2 h de trabajo).
- TDD en el dominio. Commits pequeños con mensajes en español.
- Una pantalla no está terminada si no funciona en modo claro Y en modo oscuro
  (comprobado con capturas de ambos temas) y con "reducir movimiento".
- Al cerrar cada versión: revisión de código y de seguridad, corrigiendo lo crítico
  antes de entregar.
- Las decisiones y las ideas que surgen durante el trabajo se registran en
  docs/bitacora.md.
- **Definición de Listo** (para empezar una tarea): requisito con ID y criterio
  Dado/Cuando/Entonces, riesgo asignado y casos de prueba diseñados.
- **Definición de Terminado** (para cerrar una tarea): pruebas del nivel que corresponda
  en verde, análisis estático sin errores, trazabilidad actualizada, ambos temas
  comprobados si hay interfaz, y revisión hecha.
- **Gestión de defectos**: cada defecto se registra con pasos para reproducirlo,
  resultado esperado y obtenido, entorno, severidad y prioridad; su corrección lleva una
  prueba de confirmación y una prueba de regresión que antes fallaba.
- **Independencia de la prueba**: quien escribe el código no es el único que lo valida;
  hay revisión por un agente revisor y prueba de aceptación del usuario.

## Governance

- Esta constitución prevalece sobre cualquier otra práctica del proyecto. Cada plan
  (`/speckit-plan`) DEBE incluir una comprobación de cumplimiento y justificar cualquier
  excepción.
- Una enmienda requiere: propuesta escrita en docs/bitacora.md, aprobación explícita del
  usuario y nueva versión de este documento.
- Versionado semántico: MAJOR si se elimina o redefine un principio; MINOR si se añade un
  principio o sección, o se amplía una regla; PATCH para aclaraciones de redacción.
- docs/design-system.md, docs/spec-input.md y docs/plan-input.md son guías de trabajo; si
  contradicen esta constitución, manda la constitución y se corrige la guía.

**Version**: 1.1.0 | **Ratified**: 2026-12-13 | **Last Amended**: 2026-12-13
