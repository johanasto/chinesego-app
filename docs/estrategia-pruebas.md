# Estrategia de pruebas — Mandarín de Calle

Versión 1.0 · 2026-12-13 · Alcance: v0.1 (spec 001-mvp). Se revisa al cerrar cada versión.

Marco de referencia: syllabus **ISTQB CTFL v4.0** (principios, niveles, tipos y técnicas de
prueba, proceso de prueba y pruebas basadas en riesgo) y el modelo de calidad
**ISO/IEC 25010** para las características no funcionales. Desarrolla el principio XI de
la constitución.

Las herramientas concretas se eligen en el plan técnico; aquí solo hay propuestas.

---

## 1. Contexto (principio 6: las pruebas dependen del contexto)

| Factor | Qué implica para las pruebas |
|---|---|
| App local-first, sin backend en la v0.1 | Probar a fondo el almacenamiento local, la persistencia y el modo sin conexión. No hay API que probar todavía. |
| Un solo usuario, que también es quien acepta | Las pruebas de aceptación son en su teléfono real, con una lista corta y guiada. |
| Android + web (incluido iPhone instalado) | Pruebas de compatibilidad en una matriz pequeña de dispositivos y navegadores. |
| Contenido lingüístico generado por IA | El contenido se prueba como un producto: esquema, coherencia, pinyin y audio. |
| Desarrollo por un agente de IA con cuota limitada | Automatizar todo lo repetible; las pruebas manuales se reservan para lo que solo una persona percibe (audio, sensación, legibilidad). |
| Usuario con conocimientos básicos de programación | Los informes de prueba se escriben en español sencillo, con capturas. |

## 2. Los 7 principios aplicados a este proyecto

| # | Principio ISTQB | Cómo lo aplicamos |
|---|---|---|
| 1 | Las pruebas muestran la presencia de defectos, no su ausencia | No se promete "sin errores". Se informa qué se probó, qué no y el riesgo que queda. |
| 2 | Las pruebas exhaustivas son imposibles | Los casos salen de técnicas de diseño (sección 6) y de la prioridad por riesgo (sección 3). |
| 3 | Probar pronto ahorra tiempo y dinero | Revisión estática de spec, plan y tareas antes del código; TDD en el dominio; análisis estático en cada commit. |
| 4 | Los defectos se agrupan | Se lleva la cuenta de defectos por módulo; el que más acumula recibe más pruebas en la versión siguiente. |
| 5 | Las pruebas se desgastan (paradoja del pesticida) | En cada versión se añaden casos nuevos y se hace una sesión exploratoria con un objetivo distinto. |
| 6 | Las pruebas dependen del contexto | Ver la sección 1. |
| 7 | Falacia de la ausencia de errores | Aunque todo pase, la versión no está lista si el usuario no puede estudiar a gusto en su teléfono (prueba de aceptación). |

## 3. Análisis de riesgos de producto (v0.1)

Probabilidad (P) e impacto (I) de 1 a 3. Riesgo = P × I. La intensidad de prueba sale de ahí.

| ID | Riesgo | P | I | R | Intensidad | Mitigación de prueba |
|---|---|---|---|---|---|---|
| RP-01 | Se pierde o se corrompe el progreso (cierre inesperado, la web borra los datos, importación mala) | 2 | 3 | **6** | Alta | Integración de persistencia, pruebas de recuperación, ida y vuelta exportar/importar, prueba de recarga en 3 navegadores |
| RP-02 | El repaso programa mal (repasos que no aparecen o que se amontonan) | 2 | 3 | **6** | Alta | TDD + valores límite + pruebas por propiedades sobre el planificador |
| RP-03 | La sesión no respeta 50/20/30 o el tope de tiempo (+20 %) | 2 | 2 | 4 | Media | Tablas de decisión sobre la composición de la sesión |
| RP-04 | Contenido erróneo (pinyin, significado, nivel, audio que no corresponde) | 3 | 2 | **6** | Alta | Validación de esquema, pruebas de coherencia del pinyin, revisión por segundo modelo, muestreo de audio |
| RP-05 | Algo deja de funcionar sin conexión | 2 | 3 | **6** | Alta | Pruebas de sistema en modo avión de todos los flujos del núcleo |
| RP-06 | Una actualización automática rompe la app o borra datos | 1 | 3 | 3 | Media | Prueba de actualización de la versión N a la N+1 con datos reales |
| RP-07 | Pantallas ilegibles en un tema (contraste, colores de tono) | 2 | 2 | 4 | Media | Prueba automática de contraste + capturas en ambos temas |
| RP-08 | Micrófono: permisos negados, interrupciones, sonidos que se cuelan en la grabación | 2 | 2 | 4 | Media | Transiciones de estado de la grabación + pruebas manuales en el teléfono |
| RP-09 | Constancia o sellos mal contados (zona horaria, cambio de semana) | 2 | 1 | 2 | Baja | Valores límite de fechas (domingo 23:59 → lunes 00:00) |
| RP-10 | Rendimiento: arranque lento, audio que tarda | 2 | 2 | 4 | Media | Medición en el teléfono real en cada versión |
| RP-11 | Archivo de importación malicioso o enorme | 1 | 2 | 2 | Baja | Clases de equivalencia de archivos inválidos y límite de tamaño |

Riesgos de proyecto (afectan al plan de pruebas, no al producto): cuota de Pro limitada,
un solo dispositivo Android para probar, sin revisor nativo. Se gestionan en
auditoria/04-estimacion.md.

## 4. Niveles de prueba

| Nivel | Qué prueba | Base de prueba | Quién | Criterio de salida |
|---|---|---|---|---|
| **Componente (unitaria)** | Reglas del dominio en aislamiento: planificador de repasos, composición de sesión, ritmo y fecha estimada, constancia, sellos, pinyin | Spec + modelo de datos | Agente (TDD) | ≥ 80 % sentencias y ramas en el dominio; todas en verde |
| **Integración de componentes** | Dominio + adaptadores reales: almacenamiento local, reproductor de audio, notificaciones, importación/exportación | Contratos de los puertos | Agente | Cada puerto con su prueba de contrato contra su adaptador real y su doble de prueba |
| **Sistema** | La app completa, flujos de punta a punta: bienvenida → sesión → cierre → al día siguiente | Historias de usuario | Agente (automatizado en web) + revisor de diseño | Todas las historias P1 y P2 automatizadas en web; ambos temas |
| **Integración de sistemas** | Actualizaciones automáticas, paquetes de contenido, build de Android | RF-17 | Agente + usuario | Una actualización N → N+1 verificada en el teléfono |
| **Aceptación (UAT)** | ¿Puedo estudiar cada día a gusto? | Criterios de éxito SC-001…SC-007 | **Usuario**, en su teléfono | Lista de aceptación firmada (sección 10) |

## 5. Tipos de prueba (ISO/IEC 25010)

| Característica | Qué se comprueba en la v0.1 | Cómo |
|---|---|---|
| Adecuación funcional | Todos los RF de la spec | Pruebas por nivel + trazabilidad |
| Eficiencia de desempeño | Arranque < 2 s, audio < 0,5 s, animaciones fluidas | Medición en el teléfono en cada versión |
| Compatibilidad | Android del usuario, Chrome, Firefox, Safari (iPhone instalado) | Matriz de la sección 8 |
| Usabilidad / interacción | Accesibilidad: contraste, tamaño de toque ≥ 48 dp, etiquetas para lector de pantalla, reducir movimiento, tonos no solo por color | Pruebas automáticas de accesibilidad en web + lista manual |
| Fiabilidad | Sin conexión, recuperación tras cierre inesperado, integridad de datos | Pruebas de sistema en modo avión, matar la app a mitad de guardado |
| Seguridad | Sin secretos en el cliente, importación de archivos no confiables, sin datos del estudiante enviados fuera | Análisis estático de secretos, pruebas de importación, revisión de seguridad al cerrar versión |
| Mantenibilidad | Reglas de arquitectura, complejidad, duplicación | Análisis estático y pruebas de arquitectura en cada commit |
| Portabilidad | Instalar APK, instalar web, actualizar | Prueba de instalación en limpio en cada versión |

Además, en cada cambio: **pruebas de confirmación** (el defecto corregido ya no aparece) y
**pruebas de regresión** (lo que funcionaba sigue funcionando).

## 6. Técnicas de diseño de casos, con ejemplos de este proyecto

### Caja negra
- **Clases de equivalencia**
  - Archivo de importación: válido / JSON mal formado / JSON de otra app / versión
    futura / vacío / demasiado grande.
  - Respuesta de repaso: otra vez / difícil / bien / fácil.
- **Valores límite**
  - Retención: 79 %, 80 %, 95 %, 96 %.
  - Días mínimos por semana: 0, 1, 7, 8.
  - Sesión: tiempo del ritmo +20 % exacto y +20 % + 1 actividad.
  - Sello: 79 %, 80 % de ítems recordados.
  - Cambio de semana: domingo 23:59:59 → lunes 00:00:00.
  - Unidad: 7, 8, 12 y 13 ítems.
  - Respaldo: 6 y 7 días sin exportar.
- **Tablas de decisión**
  - Composición de la sesión según: hay repasos pendientes (sí/no), hay ítems nuevos
    (sí/no), se supera el tope de tiempo (sí/no) y jerga activa (sí/no).
  - Sonido de interfaz según: modo silencio, sonidos activos, grabando y audio de estudio
    sonando.
- **Transiciones de estado**
  - Unidad: por venir → en curso → estampado.
  - Grabación: inactiva → grabando → grabada → reproduciendo → descartada; con
    interrupción (llamada) y con permiso negado.
  - Actualización: al día → descargando → pendiente → aplicada.
  - Pinyin desvanecido según los aciertos.
- **Combinatoria por pares**: tema × reducir movimiento × sonidos × vibración × modo de
  pinyin × jerga (3 × 2 × 2 × 2 × 3 × 2 = 144 combinaciones), con unos 9–12 casos que
  cubren todos los pares.

### Caja blanca
- Cobertura de **sentencias y ramas** ≥ 80 % en el dominio, medida en cada commit.
- Pruebas basadas en propiedades sobre el planificador. Por ejemplo, "un ítem respondido
  como 'fácil' nunca vuelve antes que si se hubiera respondido 'difícil'" y "ningún
  repaso queda en el pasado tras una sesión".

### Basadas en la experiencia
- **Adivinación de errores**: fechas con horario de verano, ítems sin audio, idiomas del
  sistema distintos al español, almacenamiento lleno, doble toque en "grabar".
- **Pruebas exploratorias por sesiones**: 30 min con un objetivo en cada versión. Por
  ejemplo: "volver tras 3 semanas sin estudiar" o "usar la app solo con el lector de
  pantalla".
- **Listas de comprobación**: accesibilidad, ambos temas y la lista de aceptación.

### Basadas en la colaboración
- Los criterios **Dado/Cuando/Entonces** de la spec se convierten directamente en pruebas
  de aceptación automatizadas (ATDD).

## 7. Pruebas estáticas

| Qué | Tipo de revisión | Cuándo |
|---|---|---|
| Spec, plan y tareas | Revisión técnica (el usuario + un agente revisor) con la lista de calidad de Spec Kit y `/speckit-analyze` | Antes de pasar de fase |
| Código | Análisis estático: tipos estrictos, linter, reglas de arquitectura, búsqueda de secretos | En cada commit |
| Código | Revisión por agente (`/code-review`, `/security-review`) | Al cerrar cada versión |
| Contenido | Validación de esquema + revisión por un segundo modelo + coherencia del pinyin | En cada lote de contenido |

## 8. Entornos y datos de prueba

- **Matriz de compatibilidad (v0.1)**: el teléfono Android del usuario (principal),
  Chrome y Firefox de escritorio, y Safari en iPhone instalado en la pantalla de inicio
  (si hay un iPhone disponible; si no, se anota como riesgo no cubierto).
- **Datos de prueba**
  - Un juego de contenido pequeño y estable para las pruebas (no el contenido real, que
    cambia).
  - Estudiantes "fabricados" en distintos momentos: nuevo, 2 semanas, 3 semanas sin
    estudiar.
  - Reloj controlable en las pruebas del dominio.
- Las pruebas nunca dependen de internet, salvo las de actualización.

## 9. Automatización (pirámide)

```
          ▲  Aceptación manual en el teléfono (pocas, guiadas)
         ▲▲  Sistema de punta a punta en web, ambos temas (historias P1–P2)
       ▲▲▲▲  Integración de componentes (contratos de puertos y adaptadores)
   ▲▲▲▲▲▲▲▲  Componente / dominio (la mayoría, rápidas, TDD)
```

Propuesta para el plan (a confirmar allí):
- Pruebas unitarias y de integración con el ejecutor de pruebas del ecosistema
  TypeScript.
- Pruebas de componentes de interfaz con Testing Library.
- Sistema en web con Playwright, con capturas en claro y oscuro.
- Accesibilidad con axe-core.
- Reglas de arquitectura con una herramienta de dependencias.

## 10. Proceso de prueba por versión

1. **Planificación**: se actualiza esta estrategia y el análisis de riesgos.
2. **Análisis y diseño**: por cada historia, casos con las técnicas de la sección 6,
   enlazados al RF.
3. **Implementación**: pruebas automatizadas y datos de prueba.
4. **Ejecución**: en cada commit (componente, integración y estática) y al cerrar la
   versión (sistema, compatibilidad, rendimiento y aceptación).
5. **Seguimiento y control**: cobertura, requisitos cubiertos y defectos abiertos por
   severidad.
6. **Cierre**: un informe de prueba en `docs/informes/vX.Y.md` con lo probado, lo no
   probado, los defectos y el riesgo residual.

### Criterios de entrada y salida de una versión
- **Entrada a la prueba de sistema**: el build se instala; todas las pruebas de
  componente e integración en verde.
- **Salida (se puede entregar)**:
  - 0 defectos críticos o altos abiertos.
  - 100 % de los RF con al menos una prueba en verde.
  - Cobertura del dominio ≥ 80 %.
  - Ambos temas revisados.
  - Lista de aceptación del usuario completada.

### Lista de aceptación del usuario (v0.1, en su teléfono)
1. Instalo la app desde cero y completo la bienvenida.
2. Hago una sesión completa en modo avión.
3. Al día siguiente aparecen los repasos.
4. Me grabo y comparo con el modelo.
5. Cambio de tema, de ritmo y de modo de pinyin.
6. Exporto, desinstalo, reinstalo, importo y todo sigue igual.
7. Recibo el recordatorio a la hora elegida.
8. Llega una actualización sin reinstalar.

## 11. Gestión de defectos

Cada defecto se registra en `docs/defectos.md` (o en issues, si más adelante hay un
repositorio remoto) con:
- ID
- título
- pasos para reproducirlo
- resultado esperado y resultado obtenido
- entorno (dispositivo, navegador, versión)
- severidad: crítica / alta / media / baja
- prioridad
- RF afectado
- estado: nuevo → en análisis → corregido → confirmado → cerrado

Toda corrección lleva una prueba que antes fallaba y ahora pasa.

## 12. Trazabilidad

`specs/001-mvp/trazabilidad.md` (se crea con las tareas) enlaza **RF/RNF → historia →
caso de prueba → archivo de prueba → resultado**. Ningún RF puede quedar sin al menos una
prueba.

## 13. Independencia

- Nivel 1: el agente prueba su propio código (TDD).
- Nivel 2: un agente revisor distinto revisa el diseño, la arquitectura y las pruebas
  (propuesta de subagentes en auditoria/02).
- Nivel 3: el usuario hace la prueba de aceptación.
