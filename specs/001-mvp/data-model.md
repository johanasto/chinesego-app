# Data Model — 001-mvp (v0.1)

Entidades del dominio, sus campos, reglas de validación y transiciones de estado.
Nombres de código en inglés según el glosario de docs/guia-arquitectura-y-codigo.md.
Todo dato del estudiante lleva `learnerId` (principio IV).

Tipos base:
- `LearnerId`, `ItemId`, `UnitId`, `SessionId` = cadenas con marca de tipo.
- `LocalDate` = `YYYY-MM-DD` en la hora local del teléfono.
- `Instant` = milisegundos UTC.

---

## 1. Contenido (módulo `curriculum`) — solo lectura en la app

> Los **archivos** de contenido usan los nombres en español de content/schema/README.md
> (`pinyin_habla`, `nivel`, `registro`…) y se validan con content/schema/*.schema.json.
> El adaptador `contentRecord.ts` los traduce a este modelo en inglés (decisión de T020).

### Item
| Campo | Tipo | Regla |
|---|---|---|
| id | ItemId | Único. `w0001…` (palabra) o `c001…` (chunk) |
| kind | `word` \| `chunk` | — |
| hanzi | string | 1–20 caracteres CJK (o dígitos, como 666); una sola expresión |
| pinyin | string | Pinyin de diccionario con marcas de tono; 一/不 ya cambiados |
| pinyinSpoken | string | Todos los cambios de tono (3-3, 一, 不, neutros) |
| es | string | Traducción natural (≤ 80 caracteres) |
| literal | string | Traducción literal |
| usage | string | Nota de uso (≤ 280 caracteres) |
| bookEquivalent | string \| null | Equivalente "de libro" |
| level | 1–4 | Nivel más alto de sus palabras en el temario, salvo `levelException` |
| levelException | string \| null | Motivo si el nivel no sigue la regla |
| register | `estandar` \| `neutro` \| `coloquial` \| `internet` | — |
| region | `general` \| `norte` \| `norte-pekin` \| `sur` | — |
| currency | `estable` \| `de-moda` \| `en-declive` | Si `register = internet`, `reviewedAt` es obligatorio |
| function | lista cerrada (ver content/schema/README.md) | — |
| reviewStatus | `borrador-ia` \| `revisado-ia` \| `revisado-humano` \| `verificado-nativo` | La v0.1 solo publica ≥ `revisado-ia` |
| source | string | Por ejemplo, `HSK2025+CEDICT+autor` |
| license | string | Por ejemplo, `CC BY-SA 4.0` (si deriva de CEDICT) |
| audio | AudioRef | Obligatorio |
| examples | Example[] | ≥ 1 en la v0.1 |
| unitId | UnitId | — |
| reviewedAt | `YYYY-MM` \| null | Fecha de revisión de vigencia (jerga) |

### Example
| Campo | Tipo | Regla |
|---|---|---|
| hanzi, pinyin, pinyinSpoken, es | string | Mismas reglas que Item |
| audio | AudioRef | Obligatorio |
| source / license | string | Tatoeba: `CC BY 2.0 FR` + id de la frase |

### AudioRef
`{ file: string, durationsMs: Record<VoiceId, number>, synthetic: true }`

- `file` es el nombre lógico (`audio/w147.opus`). El archivo real de cada voz vive en
  `audio/<voz>/w147.opus`.
- `durationsMs` dice en qué voces existe el audio y cuánto dura en cada una.
- En los archivos de contenido: `{ archivo, duracion_ms: { <voz>: ms }, sintetica: true }`.

### Voces (RF-11.2)
| VoiceId | Nombre visible | Motor y voz | Licencia |
|---|---|---|---|
| `kokoro-zf001` | Mujer 1 (por defecto) | Kokoro-82M v1.1-zh, `zf_001` | Apache-2.0 |
| `melo-zh` | Mujer 2 | MeloTTS-Chinese (única voz china) | MIT |
| `kokoro-yunxi` | Hombre 1 | Kokoro-82M v1.0, `zm_yunxi` | Apache-2.0 |
| `kokoro-yunjian` | Hombre 2 | Kokoro-82M v1.0, `zm_yunjian` | Apache-2.0 |

La lista vive en `content/packs/<paquete>/voces.json`.

### Unit
| Campo | Tipo | Regla |
|---|---|---|
| id | UnitId | `hsk1-u01…` |
| level | 1–4 | — |
| order | number | Orden dentro del nivel |
| itemIds | ItemId[] | 8–12 ítems |
| sealCity | `beijing` (v0.1) | — |
| sealPlace | string | Barrio del sello (por ejemplo, 胡同) |

### ContentPack
`{ version: semver, schemaVersion: number, createdAt: Instant, files: { path, sha256, bytes }[] }`

---

## 2. Estudiante y ajustes (módulos `learner-pace`, `design-system`)

### Learner
| Campo | Tipo | Regla |
|---|---|---|
| id | LearnerId | Generado en la primera apertura |
| createdAt | Instant | — |
| startedFromZero | boolean | Respuesta de la bienvenida |
| plan | `{ cue: string, place: string, time: "HH:MM" }` \| null | RF-18 |
| lastBackupAt | Instant \| null | RF-20 |
| lastKnownNow | Instant | Protección ante un reloj atrasado (caso límite) |
| onboardedAt | Instant \| null | Fin de la bienvenida; null = mostrarla (migración 3, T046) |

### Settings
| Campo | Tipo | Por defecto | Validación |
|---|---|---|---|
| pace | `relajado` \| `estandar` \| `intensivo` | `estandar` | — |
| targetRetention | number | 0.90 | 0.80–0.95 |
| pinyinMode | `siempre` \| `desvanecido` \| `nunca` | `siempre` | — |
| audioRate | number | 1.0 | 0.5–1.25 |
| voice | VoiceId \| null | null (= la voz por defecto del paquete) | texto `[a-z0-9-]+`; si el audio no existe en esa voz, suena la de por defecto |
| theme | `claro` \| `oscuro` \| `auto` | `auto` | — |
| reduceMotion | boolean | sigue al sistema | — |
| uiSounds | boolean | true | — |
| haptics | boolean | true | — |
| slangEnabled | boolean | true | — |
| minDaysPerWeek | integer | 5 | 1–7 |
| hideGamification | boolean | false | — |
| reminderTime | `"HH:MM"` \| null | del plan | — |
| keepRecordings | boolean | false | — |

Ritmo (constantes del dominio): Relajado = 5 nuevos y 10–15 min; Estándar = 10 y 20–30;
Intensivo = 20 y 45–60. El tope de la sesión es el máximo del rango × 1,2.

---

## 3. Repaso (módulo `review`)

### ReviewCard (una por ítem visto)
| Campo | Tipo | Regla |
|---|---|---|
| learnerId, itemId | — | Clave compuesta |
| state | `new` \| `learning` \| `review` \| `relearning` | Estados de FSRS |
| due | Instant | Nunca en el pasado tras guardar una respuesta |
| stability, difficulty | number | De FSRS |
| reps, lapses | integer | ≥ 0 |
| lastReview | Instant \| null | — |
| suspended | boolean | true si es jerga y `slangEnabled = false` (RF-11: suspende sin borrar) |
| successCount | integer | Para el pinyin desvanecido (≥ 3) |

**Transiciones** (FSRS): `new → learning → review`; `review → relearning` (con "otra vez")
`→ review`.

### ReviewLog
`{ id, learnerId, itemId, exerciseType, rating: again|hard|good|easy, reviewedAt: Instant,
elapsedMs, sessionId }`. Se escribe de forma **atómica** junto con la actualización de la
tarjeta (RNF-11).

`exerciseType`: `audio_to_meaning` \| `meaning_to_speech` \| `hanzi_to_reading` \|
`complete_chunk`.

---

## 4. Sesión (módulo `learner-pace`)

### StudySession
| Campo | Tipo | Regla |
|---|---|---|
| id | SessionId | — |
| learnerId | — | — |
| studyDate | LocalDate | El día en que **empezó** (caso límite de medianoche) |
| activities | Activity[] | Composición 50/20/30 (± 10 %), tope +20 % |
| cursor | integer | Índice de la actividad actual (retomar, RF-06.2) |
| status | `planned` \| `in_progress` \| `completed` | — |
| startedAt / completedAt | Instant \| null | — |

### Activity
`{ kind: review|new|production|listening_extra, itemId, exerciseType, answered: boolean }`

**Transiciones**: `planned → in_progress → completed`; desde `in_progress` se puede
cerrar la app y retomar.

---

## 5. Progreso (módulo `progress`)

### StudyDay
`{ learnerId, date: LocalDate, reviews: integer, minutes: number, spokenSeconds: number }`.
Un día "cuenta" si `reviews ≥ 1` o `minutes ≥ 2`.

### WeekSummary (calculado, no guardado)
`{ weekStart: LocalDate (lunes), daysStudied: 0–7, consistent: daysStudied ≥ minDaysPerWeek }`

### SealState
| Campo | Tipo | Regla |
|---|---|---|
| learnerId, unitId | — | — |
| status | `upcoming` \| `in_progress` \| `stamped` | — |
| progress | 0–1 | Fracción de ítems recordados en un repaso posterior |
| stampedAt | Instant \| null | — |

**Transiciones**: `upcoming → in_progress` (primer ítem aprendido) `→ stamped`
(progress ≥ 0,8). El primer sello empieza con progress visual de 0,5 (avance de regalo),
pero se estampa por la regla real.

---

## 6. Respaldo (módulo `platform`)

### BackupFile (formato JSON exportado)
```
{
  "format": "mandarin-de-calle-backup",
  "formatVersion": 1,
  "exportedAt": "<ISO>",
  "appVersion": "<semver>",
  "contentVersion": "<semver>",
  "learner": {…}, "settings": {…},
  "cards": [...], "logs": [...], "days": [...], "seals": [...], "sessions": [...],
  "itemProgress": [...]
}
```
Reglas:
- Las filas usan los nombres de columna de SQLite, sin `learner_id`: al importar se asignan
  al estudiante del dispositivo. Ni un campo de más ni de menos; claves sin repetir.
- `itemProgress` (tabla `item_progress`, migración 4) se añadió en la Fase 10: sin ella los
  sellos no se reproducen al 100 % (SC-004).
- Tamaño máximo de 20 MB.
- Con `formatVersion` mayor que el soportado → se rechaza.
- Con `formatVersion` menor → se migra.
- Se valida entero **antes** de escribir nada.
- La escritura se hace en una sola transacción.

---

## 7. Estado de actualización (módulo `updates`)
`{ appVersion, contentVersion, status: up_to_date | downloading | pending_restart, lastCheckedAt }`.
**Transiciones**: `up_to_date → downloading → pending_restart → up_to_date` (al reiniciar).

## 8. Grabación (módulo `speech`, sin persistencia por defecto)
**Transiciones**: `idle → recording → recorded → playing ⇄ recorded → discarded`.
- Interrupción (llamada) en `recording` → `idle`.
- Permiso negado → `unavailable`, y la actividad se degrada a autoevaluación.
