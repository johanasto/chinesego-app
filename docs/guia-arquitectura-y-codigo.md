# Guía de arquitectura y código limpio — Mandarín de Calle

Versión 1.0 · 2026-12-13. Desarrolla los principios V y XIV de la constitución.

Las decisiones de librerías y de estructura de carpetas exacta se toman en el plan técnico
y se registran como ADR. Esta guía fija las **reglas**.

---

## 1. Estilo arquitectónico: monolito modular + arquitectura hexagonal

**Por qué** (en sencillo): una sola app es más fácil de mantener para una persona. Pero
dentro de ella, cada parte tiene sus límites claros, como habitaciones con puertas. Así
se puede cambiar el almacenamiento, el audio o añadir cuentas sin tocar las reglas del
aprendizaje.

### Capas (de dentro hacia fuera)

```
┌──────────────────────────────────────────────┐
│  Interfaz (pantallas, componentes, temas)    │  ← solo muestra y recoge acciones
├──────────────────────────────────────────────┤
│  Aplicación (casos de uso)                   │  ← orquesta: "empezar sesión", "responder"
├──────────────────────────────────────────────┤
│  Dominio (reglas puras)                      │  ← repaso, ritmo, sesión, constancia, sellos
└──────────────────────────────────────────────┘
        ▲ puertos (interfaces) definidos por el dominio/aplicación
        │
┌──────────────────────────────────────────────┐
│  Adaptadores (almacenamiento, audio,         │  ← implementan los puertos
│  notificaciones, archivos, reloj)            │
└──────────────────────────────────────────────┘
```

### Regla de dependencias
- El **dominio** no importa nada de fuera: ni framework, ni almacenamiento, ni interfaz,
  ni la fecha del sistema (recibe un reloj).
- La **aplicación** depende del dominio y de los **puertos** (interfaces), nunca de los
  adaptadores concretos.
- Los **adaptadores** dependen de los puertos (inversión de dependencias).
- La **interfaz** solo llama a casos de uso.
- Una prueba automática de arquitectura falla si alguien rompe estas reglas
  ("función de aptitud").

### Módulos (contextos acotados)
Vienen del plan v3.1. Cada uno tiene `dominio/`, `aplicacion/`, `puertos/`,
`adaptadores/` y un único punto de entrada público.

| Módulo | Responsabilidad | Dueño de los datos |
|---|---|---|
| curriculum | Ítems, unidades, niveles, contenido instalado | Contenido |
| review | Tarjetas y planificación de repasos (FSRS) | Tarjetas, respuestas |
| learner-pace | Ritmo, fecha estimada, sesión diaria | Ajustes de ritmo, sesiones |
| progress | Constancia, sellos, estadísticas informativas | Días, semanas, sellos |
| speech | Reproducir audio, grabar y comparar (v0.2: curva de tono) | Ninguno persistente |
| design-system | Tokens, temas, tipografía, sonido y vibración | Preferencias visuales |
| updates | Estado de versión y paquetes de contenido | Versión instalada |
| platform | Puertos transversales: almacenamiento, reloj, notificaciones, archivos, cuota, auth y sync (vacíos en v0.1) | — |

- Los módulos **solo** se hablan por su API pública.
- Si un módulo necesita reaccionar a lo que pasa en otro (por ejemplo, progress cuando
  review registra una respuesta), lo hace mediante **eventos de dominio**, no llamando
  a su interior.

## 2. Principios SOLID, aplicados

| Principio | Qué significa aquí | Ejemplo |
|---|---|---|
| **S** — Responsabilidad única | Cada clase o función tiene un solo motivo para cambiar | `componerSesion` no guarda nada; solo decide qué actividades van |
| **O** — Abierto/cerrado | Añadir un tipo de ejercicio no obliga a modificar los existentes | Los tipos de ejercicio se registran en una tabla, no en un `switch` gigante |
| **L** — Sustitución de Liskov | Cualquier adaptador cumple el contrato de su puerto | El almacenamiento en memoria (pruebas) y el real pasan la **misma** prueba de contrato |
| **I** — Segregación de interfaces | Puertos pequeños y específicos | `RelojPuerto` solo da la hora; no un "ServicioSistema" que hace de todo |
| **D** — Inversión de dependencias | El dominio define lo que necesita; fuera se implementa | `RepositorioTarjetas` se define en review y se implementa en adaptadores |

## 3. Reglas de código limpio

### Nombres
- Los identificadores del código van **en inglés** (convención del ecosistema y de las
  librerías). Los términos del dominio siguen un **glosario** único (sección 6). Los
  comentarios y la documentación van **en español**.
- Los nombres revelan la intención: `dueReviews`, no `list2`. Booleanos con `is/has/can`.
- Nada de abreviaturas ambiguas ni de números mágicos: `SEAL_MASTERY_THRESHOLD = 0.8`.

### Funciones
- Pequeñas (idealmente < 20 líneas) y con un solo nivel de abstracción.
- Máximo 3 parámetros; si hacen falta más, un objeto con nombre.
- Sin efectos ocultos: una función que "calcula" no guarda ni reproduce nada.
- El dominio es **puro**: misma entrada → misma salida.

### Datos y tipos
- TypeScript en modo estricto; prohibido `any` sin un comentario que lo justifique.
- Tipos del dominio con significado (`ItemId`, `LearnerId`), no `string` sueltos.
- Los datos que vienen de fuera (contenido, importación, almacenamiento) se **validan en
  la frontera** con un esquema antes de entrar al dominio.
- Inmutabilidad por defecto en el dominio.

### Errores
- Los errores esperables ("archivo inválido", "sin permiso de micrófono", "sin espacio")
  se devuelven como un tipo `Result` (éxito o error con su motivo), no como excepciones.
- Las excepciones quedan para lo imposible (errores de programación).
- Nunca se captura un error para ignorarlo. La interfaz traduce cada error a un mensaje
  claro y sin culpa.

### Comentarios
- El código se explica por sus nombres. Los comentarios explican el **por qué**, no el
  qué.
- Toda regla de negocio no obvia enlaza su requisito: `// RF-06.1: tope +20 %`.

### Pruebas como código
- Patrón Preparar / Actuar / Comprobar.
- Una idea por prueba, con un nombre que describe el comportamiento:
  `deja_fuera_items_nuevos_cuando_la_sesion_supera_el_tope`.
- Dobles de prueba solo en los puertos, nunca dentro del dominio.

## 4. Interfaz

- Los componentes de presentación no contienen reglas de negocio: reciben datos y
  avisan de acciones.
- La lógica de pantalla vive en hooks o presentadores que llaman a casos de uso.
- Solo tokens del design-system (una regla de lint prohíbe colores y fuentes sueltos).
- Cada componente interactivo tiene una etiqueta accesible y un objetivo de toque
  ≥ 48 dp.

## 5. Decisiones de arquitectura (ADR)

Cada decisión relevante se registra en `docs/adr/NNNN-titulo.md`:

```
# NNNN — Título
Estado: propuesta | aceptada | reemplazada por NNNN
Contexto: qué problema hay y qué restricciones (constitución, costo, licencias)
Opciones: 2–3 alternativas con pros y contras
Decisión: la elegida y por qué
Consecuencias: qué se gana, qué se pierde, cómo se prueba
```

Primeros ADR esperados en el plan:
- almacenamiento local
- estructura de módulos
- reproductor y grabación de audio
- TTS local
- estrategia de actualización
- herramientas de prueba

## 6. Glosario del dominio (lenguaje ubicuo)

| Español (spec) | Código | Definición |
|---|---|---|
| Estudiante | `Learner` | La persona que aprende |
| Ítem | `Item` | Una palabra o chunk con su ficha |
| Chunk | `Chunk` (tipo de `Item`) | Expresión de varias palabras |
| Unidad | `Unit` | Grupo de 8–12 ítems con un sello |
| Tarjeta de repaso | `ReviewCard` | Estado de memoria de un ítem (una por ítem) |
| Respuesta | `ReviewLog` | Un intento con su resultado |
| Sesión | `StudySession` | Actividades de un día |
| Actividad | `Activity` | Un ejercicio dentro de la sesión |
| Ritmo | `Pace` | Relajado / Estándar / Intensivo |
| Semana constante | `ConsistentWeek` | Semana con ≥ N días estudiados |
| Sello | `Seal` | Marca de unidad dominada |
| Paquete de contenido | `ContentPack` | Versión del contenido instalado |

## 7. Lista de revisión de código (para el agente revisor)

- [ ] ¿Respeta la regla de dependencias y los límites de módulo?
- [ ] ¿El dominio sigue puro (sin fecha del sistema, almacenamiento ni interfaz)?
- [ ] ¿Nombres claros y del glosario? ¿Sin números mágicos?
- [ ] ¿Funciones pequeñas, con una responsabilidad y sin efectos ocultos?
- [ ] ¿Los errores esperables son `Result` y se muestran con un mensaje claro?
- [ ] ¿Los datos externos se validan en la frontera?
- [ ] ¿Hay pruebas del nivel correcto, con técnica de diseño y enlazadas al RF?
- [ ] ¿Solo tokens del design-system? ¿Ambos temas? ¿Accesible?
- [ ] ¿Ningún secreto ni dato del estudiante sale de la app?
- [ ] ¿Las decisiones nuevas tienen su ADR?
