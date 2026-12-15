# Matriz de trazabilidad — v0.1 (T078, RNF-14)

Versión final (T078) de la matriz creada con las tareas (597b59c), que se había quedado
en la Fase 6. Conserva sus columnas "Implementa" y "Técnica" y añade el resultado de hoy.

Enlaza **requisito → historia → pruebas (archivo y nivel) → resultado**, según
docs/estrategia-pruebas.md §12. Fecha de la última ejecución: 2026-12-15.

**Niveles:** U = unitaria (dominio o componente), C = contrato de puerto, I = integración
(SQLite con sql.js), S = sistema web (Playwright, tema claro y oscuro), P = herramienta del
pipeline de contenido (pytest o `node --test`), M = manual en el teléfono del usuario.

**Resultado:** ✅ en verde en la última ejecución. ⏳ falta un paso que solo se puede hacer
en el teléfono o con las cuentas del usuario (tarea indicada). ◐ cubierto en parte: se
dice qué falta.

Última ejecución (HECHO): `npm run check` → 52 suites y 630 pruebas en verde, más la
búsqueda de secretos; `npm run content:test` → 183 en verde; `npm run test:e2e` → 63 en
verde y 1 saltada a propósito (solo corre en el proyecto claro).

## Requisitos funcionales

| Req. | Qué pide (resumen) | Historia | Implementa | Técnica | Pruebas | Resultado |
|---|---|---|---|---|---|---|
| RF-01 | Primer uso: "¿empiezas de cero?" y, si no, prueba de nivel | US4 | T046, T048 | límites 0 y 30 | U `src/modules/learner-pace/domain/onboarding.test.ts` · I `tests/integration/onboarding.test.ts` · S `tests/e2e/us4-welcome.spec.ts` | ✅ |
| RF-02 | Elegir o cambiar el ritmo (Relajado, Estándar, Intenso) y ver la fecha estimada | US3 | T043, T044 | particiones + valores límite | U `src/modules/learner-pace/domain/pace.test.ts` · I `tests/integration/pace.test.ts` · S `tests/e2e/us3-pace.spec.ts` | ✅ |
| RF-03 | La ficha muestra hanzi, pinyin de diccionario y hablado, audio y ejemplo | US2 | T038–T040 | particiones + límites (modos de pinyin) | U `src/modules/curriculum/ui/ItemCard.test.tsx` · I `tests/integration/itemQuery.test.ts` · S `tests/e2e/us2-item.spec.ts` | ✅ |
| RF-03.1 | Cubrir las 300 palabras de HSK 1 (75 % neutro / 25 % coloquial) | US2 | T073, T076 | simulación de 7 días | P `tools/content-pipeline/tests/test_build_hsk1.py` · I `tests/integration/exposure-ratio.test.ts` · `npm run content:validate` | ✅ |
| RF-03.2 | Aviso visible en todo ítem no `verificado-nativo` | US2 | T039, T074 | estática (validador) + componente | U `src/modules/curriculum/domain/item.test.ts`, `ItemCard.test.tsx`, `exercises.test.tsx` · S `tests/e2e/us2-item.spec.ts` | ✅ |
| RF-03.3 | Fuente y licencia por ítem y pantalla de créditos | US7 | T062 | estática + sistema | U `src/app-shell/credits.test.ts` · P `test_validate.py` · S `tests/e2e/us7-settings-pairwise.spec.ts` (créditos) | ✅ |
| RF-05 | Repasos con repetición espaciada (FSRS) | US1 | T029, T030 | valores límite, propiedades | U `src/modules/review/domain/scheduler.test.ts` · C `tests/contract/reviewCardRepository.contract.test.ts` · I `tests/integration/studySession.test.ts` ("día siguiente") | ✅ |
| RF-06 | Sesión diaria ≈ 50 % repasos, 20 % nuevos, 30 % producción | US1 | T031 | tabla de decisión | U `src/modules/learner-pace/domain/composeSession.test.ts` · I `tests/integration/studySession.test.ts` · S `tests/e2e/us1-session.spec.ts` | ✅ |
| RF-06.1 | La sesión no supera en más de un 20 % el tiempo del ritmo | US1 | T031 | valores límite | U `composeSession.test.ts` (tope) | ◐ el tiempo real se mide en el teléfono (T084, paso 2) |
| RF-06.2 | Pausar y retomar sin perder respuestas | US1 | T032, T035 | transición de estados | I `studySession.test.ts` · S `us1-session.spec.ts` (guardar y salir, recargar) | ✅ |
| RF-07a | Grabarse y comparar con el modelo | US5 | T051, T052 | transición de estados | U `src/modules/learner-pace/ui/exercises/exercises.test.tsx` · C `tests/contract/recorder.contract.test.ts`, `audioPlayer.contract.test.ts` | ◐ el micrófono real: T084, paso 4 |
| RF-07a.1 | Las grabaciones se descartan al terminar la actividad | US5 | T052 | transición de estados | U `exercises.test.tsx` · C `recorder.contract.test.ts` | ✅ |
| RF-07a.2 | Sin permiso de micrófono: "repite en voz alta" | US5 | T052 | tabla de decisión | U `exercises.test.tsx` · C `recorder.contract.test.ts` | ✅ |
| RF-10 | Progreso informativo, sin XP | US6 | T057 | sistema + revisión | I `tests/integration/progress.test.ts` · S `tests/e2e/us6-progress.spec.ts` | ✅ |
| RF-11 | Ajustes: ritmo, jerga (suspende sin borrar), pinyin, velocidad… | US7 | T061 | pares | U `src/modules/learner-pace/domain/settings.test.ts`, `composeSession.test.ts` · C `reviewCardRepository.contract.test.ts`, `settingsRepository.contract.test.ts` · I `tests/integration/settings.test.ts` · S `us7-settings-pairwise.spec.ts` (9 casos por pares) | ✅ |
| RF-11.1 | Sonidos y vibración según la tabla de decisión | US7 | T060 | tabla de decisión | U `src/modules/design-system/feedback/feedback.test.ts` · C `tests/contract/feedback.contract.test.ts` | ✅ |
| RF-11.2 | 4 voces (2 de mujer, 2 de hombre), con muestra; la de por defecto como respaldo | US7 | T075, T076, T076a, T076b | particiones (voz válida, desconocida, nula) | U `src/modules/speech/domain/voice.test.ts`, `src/modules/speech/ui/VoicePicker.test.tsx`, `settings.test.ts`, `credits.test.ts` · C `audioPlayer.contract.test.ts`, `contentRepository.contract.test.ts` · I `settings.test.ts` · P `test_validate.py`, `test_build_hsk1.py`, `test_audio_tones.py` · S `tests/e2e/us7-voice.spec.ts` | ✅ voces de hombre elegidas por el usuario: las más citadas (zm_yunxi, zm_yunjian) |
| RF-12 | Exportar e importar todo el progreso en un archivo | US8 | T065, T066 | fuzzing, valores límite | U `src/modules/platform/domain/backup.test.ts` · C `tests/contract/backup.contract.test.ts` · I `tests/integration/backup-roundtrip.test.ts` · S `tests/e2e/us8-backup.spec.ts` | ✅ (Android: T084, paso 6) |
| RF-14 | Unidades de 8–12 ítems; sello al 80 % recordado | US6 | T055, T056, T058 | transición de estados, valores límite 8–12 | U `src/modules/progress/domain/seals.test.ts`, `src/modules/design-system/components/components.test.tsx` · P `test_validate.py` (valores límite 8–12) · I `progress.test.ts` | ✅ |
| RF-15 | Semanas constantes (≥ N días de lunes a domingo) | US6 | T055, T057 | valores límite (domingo/lunes, N) | U `src/modules/progress/domain/weeks.test.ts` · I `progress.test.ts` · S `us6-progress.spec.ts` | ✅ |
| RF-16 | Temas Claro, Oscuro y Automático; cambio instantáneo | US7 | T017, T061 | tabla de decisión + pares | U `src/modules/design-system/tokens/contrast.test.ts` · S `us7-settings-pairwise.spec.ts`, `tests/e2e/a11y.spec.ts` | ✅ |
| RF-17a | Se actualiza sola: Android sin reinstalar; web con el service worker | US9 | T069–T071 | transición de estados | U `src/modules/updates/domain/updateStatus.test.ts`, `UpdateBanner.test.tsx` · C `tests/contract/updates.contract.test.ts` · S `tests/e2e/us9-updates.spec.ts` | ◐ web ✅; Android con EAS Update: T082 y T084, paso 8 |
| RF-17c | Sin conexión todo funciona y se ve el estado | US9 | T070, T071 | sistema sin red | S `us9-updates.spec.ts` ("sin conexión"), `us1-session.spec.ts` | ✅ |
| RF-18 | Plan "después de ___, en ___" en el primer uso | US4 | T047, T048 | tabla de decisión | U `onboarding.test.ts` · I `tests/integration/onboarding.test.ts` · S `us4-welcome.spec.ts` | ✅ |
| RF-18.1 | Sin recordatorio si la sesión del día ya está completa | US4 | T049 | tabla de decisión | C `tests/contract/reminders.contract.test.ts` · I `onboarding.test.ts` | ◐ la notificación real: T084, paso 7 |
| RF-19 | Ocultar la constancia y los sellos | US6 | T061 | pares | I `progress.test.ts` | ✅ |
| RF-20 | Recordar exportar cada 7 días sin respaldo | US8 | T067 | valores límite (días 6/7/8) | U `backup.test.ts` · S `us8-backup.spec.ts` | ✅ |

## Requisitos no funcionales

| Req. | Qué pide (resumen) | Implementa | Técnica | Pruebas | Resultado |
|---|---|---|---|---|---|
| RNF-01 | Funciona como APK en Android y como web instalable | T069, T072, T082 | aceptación | I `tests/integration/composition.test.ts` (instalar) · S `us9-updates.spec.ts` (manifest e iconos), `tests/e2e/smoke.spec.ts` | ◐ web ✅; APK: T082 y T084, paso 1 |
| RNF-02 | Audio y fuentes de HSK 1 sin conexión tras instalar | T071, T076b | sistema sin red | S `us9-updates.spec.ts` (sin conexión; el SW precarga 3.300 URL, 30,5 MB) · P `test_validate.py` (todo audio existe) | ◐ audio ✅; las fuentes chinas aún no se incluyen (T019 aplazada) |
| RNF-03 | Abre en < 2 s, audio en < 0,5 s, 60 fps en el teléfono | — | medición | M `docs/mediciones-v0.1.md` | ⏳ T081 |
| RNF-05 | Ningún secreto en la app | T080 | estática | P `tools/check-secrets.test.mjs` · `npm run secrets` (repo + `dist/`, en `npm run check`) | ✅ 0 hallazgos |
| RNF-06 | Fuentes recortadas y renombradas si la licencia lo exige | T019 | componente (fuente sintética) | P `tools/content-pipeline/tests/test_font_subset.py` | ◐ la herramienta está probada; las fuentes todavía no se incluyen (T019) |
| RNF-07 | Los datos de la web sobreviven a recargar y cerrar | T012, T072 | sistema | I `composition.test.ts` (almacenamiento persistente) · S `us1-session.spec.ts` (recargar), `us7-settings-pairwise.spec.ts` (todo sigue tras recargar), `us8-backup.spec.ts` | ◐ Chromium ✅; Firefox y Safari sin probar (T083 o T084) |
| RNF-08 | Clave de firma en 2 lugares y guía del APK | T069, T082 | lista de comprobación | M `docs/guia-instalar-apk.md` (existe) | ⏳ respaldo de la clave: T082 |
| RNF-09 | Sin sonidos de interfaz durante el audio de estudio; < 300 ms; < 200 KB | T060 | tabla de decisión | U `feedback.test.ts` · C `feedback.contract.test.ts` | ✅ |
| RNF-10 | Contraste ≥ 4,5:1 / 3:1 en ambos temas; tonos no solo con color | T015, T016, T018 | componente (54 pares) + sistema (axe) | U `contrast.test.ts` · S `a11y.spec.ts` (axe en las 8 pantallas, claro y oscuro) y axe en cada `us*.spec.ts` | ✅ |
| RNF-11 | Cada respuesta se guarda de forma atómica | T030, T032 | contrato + sistema | C `progressRepository.contract.test.ts`, `reviewCardRepository.contract.test.ts` · I `studySession.test.ts` (cierre entre guardar y avanzar; doble toque), `tests/integration/migrations.test.ts` | ✅ |
| RNF-12 | Importar trata el archivo como no confiable | T065 | fuzzing | U `backup.test.ts` · C `backup.contract.test.ts` · S `us8-backup.spec.ts` (dañado, de otra app, versión más nueva) | ✅ |
| RNF-13 | Toque ≥ 48 dp, etiquetas, letra del sistema al 200 % | T018 | componente + sistema (axe, zoom) | U `components.test.tsx` · S `a11y.spec.ts` (≥ 48 px, axe, zoom al 200 % sin textos cortados) | ◐ web ✅; la letra grande de Android: T084 |
| RNF-14 | Cada RF y RNF con al menos una prueba trazable | T078 | revisión estática | Este documento | ✅ todos tienen al menos una prueba; los pasos en el teléfono se marcan ⏳ o ◐ |

## Criterios de éxito

| Criterio | Cómo se comprueba | Resultado |
|---|---|---|
| SC-001 | Sesión Estándar de 20–30 min en modo avión, sin bloqueos | S `us1-session.spec.ts` (sin red, completa) · M T084, paso 2 (tiempo real) | ◐ |
| SC-002 | 100 % del núcleo sin conexión | S `us1-session.spec.ts`, `us9-updates.spec.ts` · C contratos de grabación, audio y respaldo · M T084, paso 2 | ◐ |
| SC-003 | 4 de 5 días en 3 de 4 semanas | Métrica de resultado tras la entrega (no bloquea) | — se mide después |
| SC-004 | Exportar e importar reproduce el 100 % del progreso | I `backup-roundtrip.test.ts` · S `us8-backup.spec.ts` · M T084, paso 6 | ✅ (falta el teléfono) |
| SC-005 | Ninguna pantalla con problemas de contraste o legibilidad, en ambos temas | S `a11y.spec.ts` · revisión con capturas en la prueba exploratoria (T083) | ✅ automático; capturas: T083 |
| SC-006 | Una corrección llega en < 24 h sin reinstalar | S `us9-updates.spec.ts` (web) · M T084, paso 8 | ◐ |
| SC-007 | 100 % de HSK 1 válido y revisado por un segundo modelo; todo ítem con su aviso | P `npm run content:validate`, `test_validate.py` · revisión T074 (bitácora) · S `us2-item.spec.ts` | ✅ |
| SC-008 | 0 defectos críticos o altos, 100 % de RF/RNF con prueba en verde, aceptación en el teléfono | Este documento · `docs/defectos.md` · T084 | ⏳ T084 |

## Huecos abiertos (resumen)

1. **En el teléfono del usuario** (T081, T082 y T084): RNF-03, el APK (RNF-01 y RNF-08),
   la actualización en Android (RF-17a y SC-006), el micrófono (RF-07a), la notificación
   (RF-18.1), la letra grande de Android (RNF-13) y el tiempo real de la sesión (RF-06.1
   y SC-001).
2. **Fuentes chinas** (T019, aplazada): RNF-02 y RNF-06 quedan en parte hasta incluirlas.
3. **Voces** (RF-11.2): el usuario pidió las 2 voces de hombre más usadas, en lugar de
   escucharlas una a una. La voz por defecto sigue siendo Mujer 1.
