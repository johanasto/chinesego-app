# Implementation Plan: v0.1 — Estudio diario de HSK 1 (MVP)

**Branch**: `001-mvp` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

## Summary

La v0.1 entrega una app instalable (APK de Android y web instalable) para estudiar todo
HSK 1 (≈ 400 ítems, ≈ 75 % estándar y 25 % coloquial) sin conexión:
- sesión diaria con repaso espaciado FSRS
- fichas con audio sintético
- grabarse y comparar con el modelo
- ritmo elegible y plan si-entonces
- constancia por semanas y sellos por dominio
- dos temas, sonidos y vibración
- respaldo manual y actualización automática

Enfoque técnico:
- Expo SDK 58 + React Native Web, en TypeScript estricto.
- Monolito modular con arquitectura hexagonal; SQLite local.
- El contenido se genera fuera de la app con un pipeline en Python.
- Pruebas según la estrategia ISTQB del proyecto.

## Technical Context

**Language/Version**: TypeScript 5 (`strict`), Node 26 en el PC. Python 3.12 para el
pipeline de contenido (3.10 dentro de Docker o WSL2 solo si se usa MeloTTS).

**Primary Dependencies**:
- expo 58, expo-router, react-native-web
- expo-sqlite, expo-audio, expo-haptics, expo-notifications
- expo-document-picker, expo-sharing, expo-file-system, expo-localization, expo-updates
- ts-fsrs 6, zustand 5
- react-native-reanimated, react-native-svg
- @jamsch/react-native-hanzi-writer (con hanzi-writer-data)

Todas con licencia libre (MIT, Apache o BSD); ver ADR 0001–0006.

**Storage**: expo-sqlite (progreso y ajustes) + JSON empaquetado (contenido) + audio y
fuentes como recursos locales. ADR 0002.

**Testing**: Jest 30 + jest-expo 58, Testing Library RN 14, fast-check 4, Playwright +
axe (web), dependency-cruiser 18 y eslint-config-expo 58. ADR 0005 y
docs/estrategia-pruebas.md.

**Target Platform**:
- Android 10 o posterior (APK, instalado fuera de la tienda).
- Web instalable en Chrome, Edge, Firefox y Safari recientes.
- iPhone solo por web, con funciones reducidas (sin vibración ni notificaciones
  programadas).

**Project Type**: app móvil y web (una sola base de código) + herramienta de contenido
aparte (`tools/content-pipeline/`).

**Performance Goals**:
- La app abre en < 2 s desde la segunda apertura en el teléfono del usuario (RNF-03).
- Audio < 0,5 s tras el toque.
- Animaciones a 60 fps; sin trabas al pasar de una actividad a otra.

**Constraints**:
- Sin conexión para todo el estudio (III); costo cero (II); sin datos fuera del teléfono
  (X).
- Contraste ≥ 4,5:1 en texto y ≥ 3:1 en gráficos; objetivos táctiles ≥ 48 dp; letra al
  200 % sin cortes.
- Guardado atómico (RNF-11). Importaciones no confiables (RNF-12).
- APK ≤ 80 MB y web inicial ≤ 15 MB, con el audio descargado en segundo plano para el uso
  sin conexión (RNF-05).

**Scale/Scope**:
- 1 estudiante por dispositivo; ≈ 400 ítems y ≈ 800 audios.
- 8 pantallas, 4 tipos de ejercicio.
- 8 módulos de dominio.

## Constitution Check

*GATE: antes de la fase 0 → PASA. Revisado tras la fase 1 → PASA.*

| Principio | Cómo lo cumple el plan | Estado |
|---|---|---|
| I Objetivo comunicativo | Las actividades priorizan escuchar y decir chunks; cada sesión tiene al menos una producción oral (RF-05) | ✅ |
| II Costo cero | Todo es gratuito: EAS plan gratuito, Cloudflare Pages, voz local MIT o Apache. Sin tarjeta | ✅ |
| III Local-first | SQLite y recursos locales; la red solo se usa para actualizar | ✅ |
| IV Escalar sin construir de más | Puertos `AuthPort`, `SyncPort` y `EntitlementsPort` vacíos; `learnerId` en todo dato; migraciones versionadas | ✅ |
| V Hexagonal / monolito modular | 8 módulos con API pública, regla de dependencias comprobada con dependency-cruiser (ADR 0006) | ✅ |
| VI Contenido como datos | JSON versionado, esquema, validador que hace fallar el build y `reviewStatus` en cada ítem | ✅ |
| VII Audio primero | Audio en cada ítem y ejemplo; aviso de "voz sintética" | ✅ |
| VIII Etiquetas y honestidad | Registro, región y vigencia visibles; aviso `revisado-ia`; nunca `verificado-nativo` | ✅ |
| IX Ritmo del estudiante | Ritmos, retención objetivo, días mínimos y tope de sesión, sin castigo por descansar | ✅ |
| X Privacidad | Sin analítica ni red de datos; grabaciones solo en memoria por defecto | ✅ |
| XI Calidad y pruebas ISTQB | Estrategia basada en riesgos, 4 niveles, cobertura ≥ 80 % en el dominio, trazabilidad al 100 % | ✅ |
| XII Licencias | Pantalla de créditos; licencias de datos, fuentes, voz y código verificadas (research R9) | ✅ |
| XIII Identidad visual | Tokens del design-system completos (colores pendientes resueltos en R10) y regla de lint contra valores sueltos | ✅ |
| XIV Código limpio y ADR | 7 ADR, `Result` tipado, lint, tipos y arquitectura en cada commit | ✅ |

Sin violaciones: la tabla de complejidad queda vacía.

## Project Structure

### Documentation (this feature)

```text
specs/001-mvp/
├── spec.md
├── plan.md              # Este archivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1: cómo validar de punta a punta
├── contracts/
│   ├── puertos.md       # Interfaces entre dominio y adaptadores
│   └── pantallas.md     # Rutas, pantallas y qué requisitos cubren
├── checklists/requirements.md
├── trazabilidad.md      # Se crea con /speckit-tasks (RF ↔ prueba)
└── tasks.md             # Se crea con /speckit-tasks
```

### Source Code (repository root)

```text
src/app/                          # Expo Router (convención del SDK 58): solo pantallas finas
├── _layout.tsx
├── index.tsx                     # Hoy
├── bienvenida.tsx
├── sesion/index.tsx, sesion/fin.tsx
├── item/[id].tsx
├── progreso.tsx
└── ajustes/index.tsx, ajustes/creditos.tsx

src/
├── modules/
│   ├── curriculum/      {domain, application, ports, adapters, index.ts}
│   ├── review/          {…}     # FSRS (ts-fsrs) envuelto en un puerto propio
│   ├── learner-pace/    {…}     # ritmo, sesión, plan si-entonces
│   ├── progress/        {…}     # días, semanas constantes, sellos
│   ├── speech/          {…}     # reproducir y grabar
│   ├── design-system/   {tokens, theme, components, feedback}
│   ├── updates/         {…}
│   └── platform/        {clock, ids, storage/sqlite, backup, reminders, persistence}
├── shared/              # Result, tipos de marca, utilidades sin dependencias
└── app-shell/           # composition.ts (raíz de composición) y proveedores

content/
├── schema/              # Esquema JSON del contenido
├── seed/                # Semilla revisada (chunks-semilla.jsonl)
└── packs/hsk1/          # Salida del pipeline: items.json, units.json, audio/, LICENSES.md

tools/content-pipeline/  # Python: descargar fuentes, generar, validar, sintetizar voz
assets/fonts/            # Fuentes recortadas y renombradas (WOFF2 y TTF)
public/_headers          # COOP/COEP y caché para Cloudflare Pages

tests/
├── unit/                # Al lado del código también vale: *.test.ts
├── contract/            # Pruebas de contrato de cada puerto (real y doble)
├── integration/         # Casos de uso + SQLite real en memoria
├── e2e/                 # Playwright sobre dist/ (claro y oscuro, axe)
└── fixtures/            # Datos de prueba deterministas (reloj fijo, ids fijos)

docs/adr/                # 0001–0007
```

**Structure Decision**:
- Un solo proyecto Expo con monolito modular en `src/modules`.
- Las rutas de `src/app/` solo componen pantallas y llaman a los casos de uso que reciben por
  contexto.
- El pipeline de contenido es una herramienta aparte, porque no se envía con la app.

## Orden de construcción (resumen; el detalle sale de /speckit-tasks)

1. **T0 – Prueba técnica de riesgo.** Expo + SQLite web con COOP/COEP en Chrome, Firefox
   y Safari; grabar y reproducir en Android (Expo Go) y en web. Si SQLite web falla, se
   activa el plan B del ADR 0002.
2. **Base.** Herramientas de calidad (lint, tipos, arquitectura, Jest), tokens del
   design-system con su prueba de contraste, raíz de composición y `Result`.
3. **Dominio puro con pruebas primero** (técnicas de la estrategia):
   - review/FSRS y su envoltorio
   - composición de la sesión (tabla de decisión)
   - semanas constantes (valores límite)
   - sellos (transición de estados)
   - validación del respaldo
4. **Adaptadores + pruebas de contrato:** SQLite, audio, grabador, recordatorio,
   respaldo.
5. **Pantallas por historia, en orden de prioridad:** US1 → US2 → US3/US4/US5 →
   US6/US7/US8/US9.
6. **Pipeline de contenido:** HSK 1 completo, revisión de muestra a oído y validación.
   Puede ir en paralelo desde el paso 2.
7. **Sistema y aceptación:** Playwright y axe, build del APK y web, y la lista de
   aceptación de 8 pasos en el teléfono del usuario.

## Riesgos principales del plan

| Riesgo | Mitigación |
|---|---|
| SQLite web falla en Safari o Firefox | T0 temprano; IndexedDB detrás del mismo puerto |
| La voz sintética suena mal (polifónicos, erhua) | Comparar MeloTTS y Kokoro a oído; lista manual de pronunciaciones; escucha de muestra |
| El tamaño de la web por el audio | Opus o AAC a 32–48 kbps; precarga por unidades |
| Límites del plan Pro del usuario | Tareas pequeñas; commits frecuentes; seguir por historias |

## Complexity Tracking

Sin violaciones de la constitución que justificar.
