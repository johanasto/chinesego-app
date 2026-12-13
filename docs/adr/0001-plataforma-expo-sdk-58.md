# 0001 — Plataforma: Expo SDK 58 + React Native Web + TypeScript + Expo Router

**Estado:** propuesta (2026-12-13)

## Contexto
- Una sola base de código para el APK de Android (instalado fuera de la tienda) y para la
  web instalable.
- Costo cero; un solo desarrollador (agente) con un usuario que revisa.
- Constitución III (local-first), V (hexagonal) y XIV (código limpio).

## Opciones
1. **Expo SDK 58 + React Native Web + Expo Router** (preferencia del prompt). Todo en
   TypeScript. Los módulos que necesitamos (sqlite, audio, notificaciones locales,
   haptics, document-picker, localization) vienen en Expo Go, lo que permite probar sin
   compilar.
2. Flutter: buena web y buen Android, pero obliga a usar otro lenguaje (Dart) y otro
   ecosistema de pruebas, y deja fuera ts-fsrs.
3. PWA pura (solo web): no habría APK, y en Android el micrófono y las notificaciones
   serían peores.

## Decisión
Opción 1, con las versiones fijadas exactamente:
- Expo SDK 58.
- `web.output: "single"`. Una app de una sola página es más simple de dejar disponible
  sin conexión con el service worker.
- Node 26 en el PC (ya instalado: v26.13.1).

## Consecuencias
- (+) Se puede iterar en Expo Go en el teléfono durante el desarrollo; el APK final se
  compila con EAS Build.
- (+) Hay plugin y skills oficiales de Expo disponibles (auditoria/02), si el usuario lo
  aprueba.
- (−) La web y Android difieren en algunos módulos (archivos, notificaciones). Se aíslan
  con adaptadores `.web.ts`.
- Cómo se prueba: la app arranca en Android (Expo Go y APK) y en web (Chrome, Firefox).
