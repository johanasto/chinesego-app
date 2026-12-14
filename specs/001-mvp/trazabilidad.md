# Matriz de trazabilidad — 001-mvp

Une cada requisito con su tarea de implementación, su prueba y su nivel de prueba
(docs/estrategia-pruebas.md §12).
- Estado de la prueba: ⬜ pendiente · ✅ pasa · ❌ falla.
- Se actualiza en cada tarea. La versión final es T078.

| Requisito | Implementa | Prueba | Nivel / técnica | Estado |
|---|---|---|---|---|
| RF-05 FSRS, una tarjeta por ítem | T029, T030 | T025, T028 | Componente / valores límite, propiedades | ✅ |
| RF-06 Composición 50/20/30 | T031 | T026 | Componente / tabla de decisión | ✅ |
| RF-06.1 Tope +20 % | T031 | T026 | Componente / valores límite | ✅ |
| RF-06.2 Pausar y retomar | T032, T035 | T027, T036 | Componente + sistema / transición de estados | ✅ |
| RF-03 Ficha completa | T039, T040 | T041, us2-item.spec | Componente + sistema | ✅ |
| RF-03 Modos de pinyin | T038 | T037, itemQuery.test | Componente / particiones + límites | ✅ |
| RF-03.1 Todo HSK 1, 75/25 en 7 días | T073, T076 | T021, T077 | Integración / simulación | ⬜ |
| RF-03.2 Aviso `revisado-ia` | T039, T074 | T021, T041 | Estática (validador) + componente | 🟨 componente ✅, falta T074 |
| RF-03.3 Fuente, licencia y créditos | T062 | T021, T079 | Estática + sistema | ⬜ |
| RF-02 Ritmo y fecha estimada | T043, T044 | T042, pace.test (integración), us3-pace.spec | Componente / particiones + valores límite + sistema | ✅ |
| RF-01 ¿Empiezas de cero? + prueba de 30 | T046, T048 | T045, onboarding.test, us4-welcome.spec | Componente / límites 0 y 30 + integración + sistema | ✅ |
| RF-18 Plan si-entonces + recordatorio | T047, T048 | T045, reminders.contract, us4-welcome.spec | Componente / tabla de decisión + contrato + sistema | 🟨 falta ver el aviso real en Android |
| RF-18.1 Sin recordatorio si ya estudió | T049 | T045, onboarding.test | Componente / tabla de decisión + integración | ✅ |
| RF-07a Grabarse y comparar | T051, T052 | T050 | Componente / transición de estados | ⬜ |
| RF-07a.1 Descartar la grabación | T052 | T050 | Componente | ⬜ |
| RF-07a.2 Sin micrófono → autoevaluación | T052 | T050 | Componente | ⬜ |
| RF-15 Semanas constantes y mapa de calor | T055, T057 | T053 | Componente / valores límite | ⬜ |
| RF-14 Unidades 8–12 y sellos al 80 % | T055, T056, T058 | T021, T054 | Componente / transición de estados, límites | ⬜ |
| RF-19 Ocultar constancia y sellos | T061 | T063 | Sistema / pares | ⬜ |
| RF-10 Progreso informativo, sin XP | T057 | T079 | Sistema + revisión | ⬜ |
| RF-16 Temas claro, oscuro y auto | T017 | T017 ✅ (tabla de decisión), T063, T079 | Componente + sistema / pares | 🟨 |
| RF-11 Ajustes (jerga suspende sin borrar) | T061 | T063, T028 | Sistema / pares + contrato | ⬜ |
| RF-11.1 Sonidos y vibración según tabla | T060 | T059 | Componente / tabla de decisión | ⬜ |
| RF-12 Exportar e importar con versión | T065, T066 | T064, T068 | Componente + integración / fuzzing, límites | ⬜ |
| RF-20 Aviso cada 7 días | T067 | T064 (ampliar con días 6/7/8) | Componente / valores límite | ⬜ |
| RF-17a Actualización automática | T069–T071 | T084 | Aceptación | ⬜ |
| RF-17c Sin conexión + estado de la actualización | T070, T071 | T036 | Sistema | ⬜ |
| RNF-01 APK y web instalable | T069, T072, T082 | T084 | Aceptación | ⬜ |
| RNF-02 Audio y fuentes sin conexión | T071 | T036 | Sistema | ⬜ |
| RNF-03 < 2 s, audio < 0,5 s, 60 fps | — | T081 | Sistema / medición en el teléfono | ⬜ |
| RNF-05 Sin secretos | — | T080 | Estática | ⬜ |
| RNF-06 Fuentes recortadas y renombradas | T019 | T019 ✅ (fuente sintética) | Componente | 🟨 falta con fuentes reales |
| RNF-07 Datos web persistentes | T012, T072 | T003 ✅ Chrome, T036 | Sistema en 3 navegadores | 🟨 falta Firefox/Safari |
| RNF-08 Clave en 2 lugares + guía | T069, T082 | T084 | Aceptación / lista de comprobación | ⬜ |
| RNF-09 Silencio al grabar; < 300 ms; < 200 KB | T060 | T059 | Componente / tabla de decisión | ⬜ |
| RNF-10 Contraste y no solo color | T015 | T016 ✅ (54 pares), T018 ✅, T079 | Componente + sistema (axe) | 🟨 componente ✅, falta sistema |
| RNF-11 Guardado atómico | T030, T032 | T028, T036 | Contrato + sistema | ✅ |
| RNF-12 Importación no confiable | T065 | T064 | Componente / fuzzing | ⬜ |
| RNF-13 48 dp, lector, letra al 200 % | T018 | T018 ✅, T079 | Componente + sistema | 🟨 componente ✅, falta sistema |
| RNF-14 Trazabilidad | T078 | Revisión de esta matriz | Estática | ⬜ |
| SC-001 a SC-008 | — | T081, T083, T084 | Aceptación | ⬜ |
