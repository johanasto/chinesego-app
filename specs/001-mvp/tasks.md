# Tasks: v0.1 — Estudio diario de HSK 1 (MVP)

**Input**: specs/001-mvp/ (plan.md, spec.md, data-model.md, contracts/, research.md,
quickstart.md)

**Pruebas**: SÍ se incluyen. La constitución (principio XI) y RNF-14 las exigen.
- El dominio se construye **probando primero**: la prueba se escribe y falla antes del
  código.
- Las técnicas de prueba citadas vienen de docs/estrategia-pruebas.md §6.

**Formato**: `- [ ] T### [P?] [US?] Descripción con ruta`.
- `[P]` = puede hacerse en paralelo: otro archivo y sin tareas pendientes de las que
  dependa.
- Cada tarea termina con un commit pequeño cuando pasa `npm run check` (tipos + lint +
  arquitectura + pruebas).

---

## Fase 1: Puesta en marcha

**Propósito:** crear el proyecto y la prueba técnica de riesgo (T0 del plan).

- [x] T001 Crear el proyecto Expo SDK 58 con TypeScript y Expo Router en la raíz (`package.json`, `app.json`, `tsconfig.json` con `strict`), con `web.output: "single"` (ADR 0001)
- [x] T002 Configurar Metro para `.wasm` y añadir `public/_headers` con COOP `same-origin` y COEP `credentialless` (ADR 0002) en `metro.config.js` y `public/_headers`
- [x] T003 (web Chrome ✅; la pantalla temporal se borró el 2026-12-15 por D-05: Android, Firefox y Safari los cubre la app real en T084) Prueba técnica de riesgo: pantalla temporal en `src/app/spike.tsx` que escribe, lee y recarga una fila de SQLite y graba y reproduce 3 s de audio; ejecutar en Chrome, Firefox, Safari (si hay) y Android con Expo Go; anotar el resultado en `docs/bitacora.md` y activar el plan B del ADR 0002 si SQLite web falla
- [x] T004 Instalar y configurar ESLint plano con eslint-config-expo, más una regla que prohíbe colores hex y `fontFamily` fuera de `src/modules/design-system/tokens/`, en `eslint.config.js`
- [x] T005 [P] Instalar Jest 30 + jest-expo + @testing-library/react-native + fast-check; cobertura mínima del 80 % (líneas y ramas) en `src/modules/*/domain/**`, en `jest.config.js`
- [x] T006 [P] Instalar dependency-cruiser con las reglas de la guía de arquitectura (el dominio no importa nada externo; los módulos solo se importan por su `index.ts`; `app/` no importa adaptadores) en `.dependency-cruiser.cjs`
- [x] T007 [P] Instalar Playwright y @axe-core/playwright, con configuración que sirve `dist/` en local y proyectos para los temas claro y oscuro, en `playwright.config.ts`
- [x] T008 Scripts `typecheck`, `lint`, `arch`, `test`, `test:e2e`, `content:validate` y `check` (los cuatro primeros juntos) en `package.json`; ampliar `.gitignore` con `credentials.json` y `dist/`
- [x] T009 [P] Crear las carpetas de módulos vacías con su `index.ts` según plan.md (`src/modules/{curriculum,review,learner-pace,progress,speech,design-system,updates,platform}/`)

**Punto de control:** `npm run check` pasa en un proyecto vacío y la prueba técnica está
anotada en la bitácora.

---

## Fase 2: Base (bloquea todas las historias)

### Compartido y plataforma
- [x] T010 [P] `Result<T,E>`, tipos de marca (`LearnerId`, `ItemId`, `UnitId`, `SessionId`, `LocalDate`, `Instant`) y utilidades de fecha local con sus pruebas, en `src/shared/` y `src/shared/*.test.ts`
- [x] T011 [P] Prueba de contrato y adaptadores de `ClockPort` e `IdPort` (real y reloj fijo de prueba) en `src/modules/platform/` (contracts/puertos.md)
- [x] T012 Adaptador SQLite: apertura, migraciones versionadas (migración 001 con las tablas de data-model.md §2–§5) y ayuda para transacciones, en `src/modules/platform/adapters/sqlite/`; prueba de migración en `tests/integration/migrations.test.ts`
- [x] T013 Raíz de composición con adaptadores reales y dobles, y proveedor de React para inyectar los casos de uso, en `src/app-shell/composition.ts` y `src/app-shell/Providers.tsx` (ADR 0006)
- [x] T014 [P] Puertos vacíos `AuthPort` (único estudiante local), `SyncPort` (`not_available`) y `EntitlementsPort` (siempre true) en `src/modules/platform/` (principio IV)

### Design-system
- [x] T015 Tokens de color de ambos temas, tipografía, espaciado y movimiento desde docs/design-system.md, en `src/modules/design-system/tokens/`
- [x] T016 Prueba de contraste WCAG sobre la lista explícita de pares texto/fondo (≥ 4,5) y gráfico/fondo (≥ 3), con letra grande del sello ≥ 3, en `src/modules/design-system/tokens/contrast.test.ts` (RNF-10)
- [x] T017 Proveedor de tema (claro, oscuro, automático) y hook `useTheme`, en `src/modules/design-system/theme/`
- [x] T018 [P] Componentes base accesibles (Botón, Texto, Tarjeta, Etiqueta, Barra de progreso, Hanzi con pinyin por carácter): objetivos ≥ 48 dp, `accessibilityLabel` obligatorio y escalado de letra, en `src/modules/design-system/components/`, con pruebas de componente (RNF-13)
- [x] T019 (script y prueba hechos; la generación real con LXGW WenKai, Noto Sans SC y Ma Shan Zheng se hace en la Fase 12, cuando exista todo el texto) Fuentes recortadas y renombradas: script `tools/fonts/subset.py` (fontTools) que lee los caracteres del contenido y genera WOFF2 y TTF en `assets/fonts/`, con su licencia en `assets/fonts/LICENSES.md` (RNF-06)

### Contenido (puede ir en paralelo con el resto de la fase)
- [x] T020 Esquema JSON de Item, Example, AudioRef, Unit y ContentPack según data-model.md §1 (Item.level, Item.register, Item.region, Item.currency, Item.reviewStatus, Item.examples ≥ 1, Unit.itemIds 8–12), en `content/schema/*.schema.json`
- [x] T021 Validador en Python con pruebas de datos buenos y malos (incluidos valores límite: 7, 8, 12 y 13 ítems por unidad; `verificado-nativo` prohibido; falta de audio o de licencia), en `tools/content-pipeline/validate.py` y `tools/content-pipeline/tests/`
- [x] T022 Descarga y lectura de las fuentes de datos (ofou/HSK3.0 nivel 1, CC-CEDICT, Tatoeba cmn–spa y cmn–eng) con sumas SHA-256, en `tools/content-pipeline/sources.py` (ADR 0007)
- [x] T023 (muestra automática de 35 casos de libro + coincidencia con la semilla; la muestra de 50 revisada por una persona sigue pendiente) Generador de pinyin y pinyin hablado (pypinyin con `tone_sandhi=True` + lista manual en `tools/content-pipeline/overrides.yaml`), comparado con la muestra revisada de 50 ítems en `tools/content-pipeline/tests/test_pinyin.py`
- [x] T024 Adaptador de lectura del paquete de contenido (`ContentRepository` sobre JSON empaquetado; elegir ítems nuevos pasa a ser un caso de uso de learner-pace) con su prueba de contrato, en `src/modules/curriculum/adapters/` (contracts/puertos.md)

**Punto de control:** la base está lista; las historias pueden empezar.

---

## Fase 3: US1 — Sesión diaria sin conexión (P1) 🎯 MVP

**Objetivo:** hacer una sesión completa de repaso y nuevos, sin internet, que se guarda.
**Prueba independiente:** en modo avión, completar una sesión; cerrar a mitad y retomar
(quickstart §2.1–2.2).

### Pruebas primero
- [x] T025 [P] [US1] Pruebas de `Scheduler` (envoltorio de ts-fsrs): retención 0,79/0,80/0,95/0,96 (valores límite), `due` nunca en el pasado y propiedades con fast-check, en `src/modules/review/domain/scheduler.test.ts`
- [x] T026 [P] [US1] Tabla de decisión de la composición de la sesión: 50/20/30 ± 10 %, escuchar + hablar ≈ 65 %, tope +20 % que recorta primero los nuevos, jerga suspendida excluida, en `src/modules/learner-pace/domain/composeSession.test.ts` (RF-06, RF-06.1)
- [x] T027 [P] [US1] Transiciones de StudySession (`planned → in_progress → completed`, retomar en `cursor`) y caso límite de medianoche (`studyDate` = día de inicio), en `src/modules/learner-pace/domain/session.test.ts`
- [x] T028 [P] [US1] Prueba de contrato de `ReviewCardRepository`: `saveAnswer` atómico (un fallo simulado no deja la tarjeta sin su registro), con la implementación en memoria y la de SQLite, en `tests/contract/reviewCardRepository.contract.test.ts` (RNF-11)

### Implementación
- [x] T029 [US1] Entidades `ReviewCard` y `ReviewLog` (data-model.md §3: ReviewCard.state, ReviewCard.due, ReviewCard.reps, ReviewCard.lapses, ReviewCard.suspended, ReviewLog.rating, ReviewLog.exerciseType) y `Scheduler` sobre ts-fsrs, en `src/modules/review/domain/`
- [x] T030 [US1] `ReviewCardRepository` en SQLite con transacción, en `src/modules/review/adapters/sqliteReviewCardRepository.ts`
- [x] T031 [US1] `composeSession` y entidades `StudySession` y `Activity` (data-model.md §4: StudySession.studyDate, StudySession.cursor, StudySession.status, Activity.kind), en `src/modules/learner-pace/domain/`
- [x] T032 [US1] Casos de uso `StartOrResumeSession`, `AnswerActivity` (guarda en el momento y emite `AnswerRecorded`) y `FinishSession`, en `src/modules/learner-pace/application/`, con prueba de integración sobre SQLite en memoria en `tests/integration/studySession.test.ts` (hecho como un `StudyService`: `today` empieza o retoma, `answer` guarda y emite, la sesión termina sola con la última respuesta y emite `SessionCompleted`)
- [x] T033 [P] [US1] `AudioPlayerPort` con expo-audio y doble de prueba, con prueba de contrato, en `src/modules/speech/adapters/` (ADR 0003)
- [x] T034 [US1] Componentes de los 4 ejercicios (audio → significado, significado → decirlo sin grabación todavía, hanzi → lectura, completar el chunk) y los 4 botones de autoevaluación con texto, en `src/modules/learner-pace/ui/exercises/`
- [x] T035 [US1] Pantallas Hoy (`src/app/index.tsx`), Sesión (`src/app/sesion/index.tsx`, con "guardar y salir") y Fin de sesión (`src/app/sesion/fin.tsx`) según contracts/pantallas.md
- [x] T036 [US1] Prueba de sistema web: sesión completa sin red y cierre a mitad con retomar, en `tests/e2e/us1-session.spec.ts`

**Punto de control:** la US1 funciona sola con el contenido de la semilla.

---

## Fase 4: US2 — Ficha de ítem con audio y pinyin a mi medida (P1)

**Objetivo:** ver toda la información de un ítem, con audio y etiquetas honestas.
**Prueba independiente:** abrir un ítem coloquial y uno estándar (quickstart §2.3).

- [x] T037 [P] [US2] Pruebas del modo de pinyin (siempre / desvanecido tras ≥ 3 aciertos con `ReviewCard.successCount` / nunca) por partición de equivalencia y valores 2/3/4, en `src/modules/curriculum/domain/pinyinVisibility.test.ts`
- [x] T038 [US2] Regla `pinyinVisibility` en `src/modules/curriculum/domain/pinyinVisibility.ts`
- [x] T039 [US2] Componentes Etiquetas (Item.register, Item.region, Item.currency, Item.level, Item.reviewStatus de data-model.md §1) y Aviso de estado "revisado por IA", en `src/modules/curriculum/ui/` (RF-03.2)
- [x] T040 [US2] Pantalla Ficha `src/app/item/[id].tsx` (consulta `ItemQuery` en learner-pace; prueba de sistema en `tests/e2e/us2-item.spec.ts`): hanzi, pinyin (Item.pinyin) y pinyin hablado (Item.pinyinSpoken), audio con velocidad (Settings.audioRate), traducciones (Item.es, Item.literal), nota (Item.usage), ejemplo con audio (Item.examples) y "de libro" (Item.bookEquivalent)
- [x] T041 [US2] Prueba de componente de la ficha: estado visible, ninguna información solo por color y lector de pantalla, en `src/modules/curriculum/ui/ItemCard.test.tsx`

---

## Fase 5: US3 — Elegir mi ritmo y ver mi fecha estimada (P2)

**Prueba independiente:** cambiar el ritmo y ver la fecha nueva al instante (quickstart §2.5).

- [x] T042 [P] [US3] Pruebas de `Pace` y `estimateFinishDate` para HSK 1 y HSK 4 (5/10/20 nuevos al día, días mínimos 1–7, ítems ya vistos), en `src/modules/learner-pace/domain/pace.test.ts` (RF-02)
- [x] T043 [US3] `Pace` y `estimateFinishDate` en `src/modules/learner-pace/domain/pace.ts`, y `SettingsRepository` en SQLite (data-model.md §2: Settings.pace, Settings.targetRetention 0,80–0,95, Settings.minDaysPerWeek 1–7) en `src/modules/learner-pace/adapters/`
- [x] T044 [US3] Selector de ritmo con la fecha estimada, para la bienvenida y los ajustes, en `src/modules/learner-pace/ui/PacePicker.tsx` (usado ya en `src/app/ajustes/index.tsx`, que de momento solo tiene el ritmo; la bienvenida lo usará en T048 y el resto de Ajustes llega con T061; prueba de sistema en `tests/e2e/us3-pace.spec.ts`)

---

## Fase 6: US4 — Empezar desde cero (P2)

**Prueba independiente:** instalación limpia → bienvenida en 3 pasos → plan y recordatorio
(quickstart §2.5).

- [x] T045 [P] [US4] Pruebas de la prueba de nivel de 30 ítems (los aciertos se marcan como vistos; 0 y 30 aciertos) y del recordatorio (tabla de decisión: permiso, plataforma, sesión ya completa → RF-18.1), en `src/modules/learner-pace/domain/onboarding.test.ts`
- [x] T046 [US4] Entidad `Learner` (data-model.md §2: Learner.startedFromZero, Learner.plan, Learner.lastKnownNow) con `LearnerRepository` en SQLite, en `src/modules/learner-pace/`
- [x] T047 [US4] `ReminderPort`: en Android, expo-notifications con canal creado antes del permiso, `trigger DAILY` y `skipToday`; en web, `isSupported() = false` y aviso dentro de la app; en `src/modules/platform/adapters/reminders/` y `reminders.web.ts` (research R4)
- [x] T048 [US4] Pantalla de bienvenida `src/app/bienvenida.tsx` (pasos en `learner-pace/ui/welcome/`; prueba de sistema en `tests/e2e/us4-welcome.spec.ts`): ¿de cero? → prueba de 30 (opcional) → plan "después de ___, en ___" + hora → ritmo; textos sin culpa
- [x] T049 [US4] Al completar una sesión, cancelar el recordatorio de hoy (escucha el evento `SessionCompleted`) en `src/modules/learner-pace/application/skipReminderOnCompletion.ts` (RF-18.1)

---

## Fase 7: US5 — Grabarme y escucharme (P2)

**Prueba independiente:** grabar, escuchar y comparar; negar el micrófono y seguir
(quickstart §2.4).

- [x] T050 [P] [US5] Pruebas de transición de estados de la grabación (`idle → recording → recorded → playing ⇄ recorded → discarded`; interrupción → `idle`; permiso negado → `unavailable`), en `src/modules/speech/domain/recording.test.ts`
- [x] T051 [US5] Máquina de estados de la grabación en `src/modules/speech/domain/recording.ts` y `RecorderPort` con expo-audio, más su doble y prueba de contrato, en `src/modules/speech/adapters/`
- [x] T052 [US5] Añadir la grabación al ejercicio "significado → decirlo", con descarte al terminar (Settings.keepRecordings = false por defecto) y degradación sin micrófono, en `src/modules/learner-pace/ui/exercises/SayIt.tsx` (RF-07a, RF-07a.1, RF-07a.2)

---

## Fase 8: US6 — Constancia semanal y sellos (P3)

**Prueba independiente:** con reloj de prueba, el cambio de semana y el estampado de un
sello se ven bien (quickstart §2.6).

- [x] T053 [P] [US6] Pruebas de semanas constantes: domingo 23:59:59 → lunes 00:00, día que cuenta (1 repaso o 2 minutos; 0 repasos y 1:59), N = 1/5/7, reloj atrasado (Learner.lastKnownNow), en `src/modules/progress/domain/weeks.test.ts` (RF-15)
- [x] T054 [P] [US6] Pruebas de transiciones de sellos (`upcoming → in_progress → stamped` al 80 %: 79 % no, 80 % sí; primer sello a medio estampar solo en lo visual), en `src/modules/progress/domain/seals.test.ts` (RF-14)
- [x] T055 [US6] `StudyDay`, `WeekSummary` y `SealState` (data-model.md §5: StudyDay.reviews, StudyDay.minutes, StudyDay.spokenSeconds, SealState.status, SealState.progress) y `ProgressRepository` en SQLite, en `src/modules/progress/`
- [x] T056 [US6] `progress` se suscribe a `AnswerRecorded` para actualizar días y sellos, en `src/modules/progress/application/onAnswerRecorded.ts`
- [x] T057 [US6] Pantalla Progreso `app/progreso.tsx`: ítems por nivel, minutos hablados, frases de calle, mapa de calor y lista de sellos de 北京; sin XP y sin mensajes de pérdida (RF-10, RF-15)
- [x] T058 [US6] Animación de estampado del sello (escala 1,2 → 1 con Reanimated; sin animación si "reducir movimiento" está activo) en `src/modules/design-system/components/Seal.tsx`

---

## Fase 9: US7 — Temas, sonidos y ajustes (P3)

**Prueba independiente:** cambiar de tema y ajustes; no suena nada mientras se graba
(quickstart §2.7).

- [x] T059 [P] [US7] Tabla de decisión de `FeedbackPort` (sonidos activados o no × vibración activada o no × grabando × audio de estudio sonando × modo silencio), en `src/modules/design-system/feedback/feedback.test.ts` (RF-11.1, RNF-09)
- [x] T060 [US7] `FeedbackPort` con expo-audio (`preload`) y expo-haptics, y sonidos < 300 ms y < 200 KB en total en `assets/sounds/` con su licencia, en `src/modules/design-system/feedback/`
- [x] T061 [US7] Pantalla Ajustes `app/ajustes/index.tsx` con todos los campos de Settings (data-model.md §2); al desactivar la jerga se llama a `ReviewCardRepository.setSuspended` (suspende sin borrar, RF-11)
- [x] T062 [US7] Pantalla Créditos y licencias `app/ajustes/creditos.tsx` generada desde los `LICENSES.md` del contenido, las fuentes y los sonidos, más el aviso "voz sintética" (RF-03.3)
- [x] T063 [US7] Prueba combinatoria por pares de ajustes (tema × pinyin × sonidos × vibración × reducir movimiento × jerga, unos 10 casos) en `tests/e2e/us7-settings-pairwise.spec.ts`

---

## Fase 10: US8 — Respaldo de mi progreso (P3)

**Prueba independiente:** exportar, borrar, importar; un archivo malo se rechaza sin tocar
nada (quickstart §2.8).

- [x] T064 [P] [US8] Pruebas de `validateBackup` y migración: formato válido, versión anterior (se convierte), versión más nueva (se rechaza), > 20 MB (20 MB justos pasa), JSON roto, campos de más o tipos incorrectos, y fuzzing con fast-check; en `src/modules/platform/domain/backup.test.ts` (RF-12, RNF-12)
- [x] T065 [US8] `BackupFile` (data-model.md §6) con `exportBackup` e `importBackup` (validar todo primero y escribir en una sola transacción), en `src/modules/platform/application/backup.ts`
- [x] T066 [US8] `BackupPort`: en Android, File + Sharing y DocumentPicker; en web, Blob y descarga, y DocumentPicker con `file.text()`; en `src/modules/platform/adapters/backup/` y `backup.web.ts` (research R5)
- [x] T067 [US8] Aviso de respaldo cada 7 días (Learner.lastBackupAt) en Hoy y sección de respaldo en Ajustes (RF-20)
- [x] T068 [US8] Prueba de integración: exportar → instalación limpia → importar reproduce el 100 % (SC-004), en `tests/integration/backup-roundtrip.test.ts`

---

## Fase 11: US9 — La app se actualiza sola (P3)

**Prueba independiente:** publicar N+1 y verlo llegar al teléfono y a la web
(quickstart §2.9).

- [x] T069 [US9] `eas.json` con el perfil `preview` (`buildType: apk`, `channel`), `runtimeVersion: { policy: "fingerprint" }` en `app.json`, y guía de instalación del APK y de respaldo de la clave en `docs/guia-instalar-apk.md` (ADR 0004, RNF-08)
- [x] T070 [US9] `UpdatePort` con expo-updates (Android) y el service worker (web), con estado `up_to_date | downloading | pending_restart` (data-model.md §7), en `src/modules/updates/`
- [x] T071 [US9] Service worker con Workbox `generateSW` sobre `dist/` (precarga del audio de HSK 1, fuentes y la app) y aviso "Nueva versión lista, reiniciar", en `workbox-config.js` y `src/modules/updates/ui/UpdateBanner.tsx` (RF-17a, RF-17c, RNF-02)
- [x] T072 [US9] Solicitar `navigator.storage.persist()` y sugerir instalar la web (también en el iPhone) en `src/modules/platform/adapters/persistence.web.ts` (RNF-07, RNF-01)

---

## Fase 12: Contenido completo de HSK 1 (en paralelo desde la Fase 2)

- [x] T073 Generar el borrador de HSK 1: 300 palabras y ≈ 100 chunks, con traducción, nota, ejemplo de Tatoeba y unidades de 8–12 ítems, en `content/packs/hsk1/items.json` y `units.json` (RF-03.1)
- [x] T074 Revisión por un segundo modelo, marcado como `revisado-ia` y validación al 100 % (SC-007), con un informe en `content/packs/hsk1/REVISION.md`
- [x] T075 Escucha de muestra: generar 20 ítems con MeloTTS y con Kokoro; el usuario elige la voz (requiere el OK del usuario para instalar Docker o WSL2 si se elige MeloTTS); anotar la elección en `docs/bitacora.md` (hecho en la nube, sin Docker: el usuario pidió dejar 4 voces para probarlas en la app, RF-11.2)
- [x] T076 Sintetizar todo el audio (≈ 816 archivos por voz × 4 voces, Opus de 40 kbps) con los tonos de `pinyin_habla`, en `content/packs/hsk1/audio/<voz>/`, `voces.json` y `LICENSES.md`
- [x] T076a Voz en Ajustes (RF-11.2): `Settings.voice`, selector con muestra y reproducción con la voz elegida (si falta, la voz por defecto), con pruebas
- [x] T076b Conectar el audio y el paquete HSK 1 a la app: mapa de archivos de audio generado, Opus en Metro, el paquete HSK 1 en lugar del de desarrollo y validación del paquete con audio
- [x] T077 Comprobar la proporción estándar/coloquial de 75/25 en 7 días simulados (± 10 %) en `tests/integration/exposure-ratio.test.ts` (RF-03.1)

---

## Fase 13: Pulido, sistema y aceptación

> **Estado (2026-12-15):** cerrada en lo que no necesita al usuario (T078, T079, T080 y la sesión 1 de T083). Quedan pendientes del usuario T081, T082, la sesión 2 de T083 y T084: necesitan su teléfono o sus cuentas gratuitas de Expo y Cloudflare.

- [x] T078 Matriz de trazabilidad completa (cada RF y RNF con su prueba) en `specs/001-mvp/trazabilidad.md` (RNF-14)
- [x] T079 [P] Pruebas de sistema web con axe en todas las pantallas, en claro y oscuro, con reducir movimiento y letra al 200 %, en `tests/e2e/a11y.spec.ts` (RNF-10, RNF-13, SC-005)
- [x] T080 [P] Comprobar que no hay secretos (búsqueda de claves y tokens en el bundle y el repo) en `tools/check-secrets.mjs` (RNF-05)
- [ ] T081 Medir en el teléfono: apertura < 2 s desde la segunda vez, audio < 0,5 s y fluidez, y anotarlo en `docs/mediciones-v0.1.md` (RNF-03)
- [ ] T082 Build del APK con EAS y despliegue de la web en Cloudflare Pages (requiere las cuentas gratuitas del usuario); descargar la clave y respaldarla en 2 lugares (RNF-08)
- [ ] T083 Prueba exploratoria guiada (2 sesiones de 45 min, con su informe) en `docs/exploratoria-v0.1.md` — sesión 1 hecha (2026-12-15); falta la sesión 2 con el usuario
- [ ] T084 Aceptación del usuario: lista de 8 pasos de docs/estrategia-pruebas.md §10 en su teléfono; defectos en `docs/defectos.md`; salida según SC-008

---

## Dependencias y orden

- **Fase 1 → Fase 2 → historias.** T003 (prueba técnica) puede cambiar el ADR 0002 antes
  de T012.
- **US1** necesita la base completa. Las demás historias pueden empezar tras la base, pero
  todas se prueban de punta a punta dentro de la sesión, así que en la práctica van
  después de la US1.
  - **US2** solo necesita `ContentRepository` (T024).
  - **US3 y US4** necesitan `Settings` y `Learner`.
  - **US5** amplía el ejercicio de la US1 (T034).
  - **US6** escucha `AnswerRecorded` (T032).
  - **US7** necesita los reproductores de audio de la US1 y la US5 para el silencio.
  - **US8** necesita los repositorios de las US1, US3, US4 y US6 para exportar todo.
  - **US9** es independiente tras la base.
- **Fase 12** corre en paralelo desde T020–T023; T073–T076 deben estar listas antes de
  T084.

## Paralelismo (ejemplos)

- **Fase 1:** T005, T006, T007 y T009 a la vez tras T001.
- **US1:** T025, T026, T027 y T028 (pruebas) a la vez; T033 en paralelo con T029–T032.
- **US6:** T053 y T054 a la vez.
- Una sola persona (el agente) trabaja en orden. El paralelismo sirve para repartir en
  subagentes si el usuario lo aprueba.

## Estrategia de entrega

1. **MVP = Fases 1–3 (US1)** con la semilla de 27 ítems. Primera prueba en el teléfono
   con Expo Go.
2. Después: US2 → US3/US4/US5 → US6–US9, con una demo en el teléfono al cerrar cada
   historia.
3. Contenido completo (Fase 12) antes de la aceptación.
4. Al final, la Fase 13 y la entrega v0.1 cuando se cumpla SC-008.
