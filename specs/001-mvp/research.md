# Research — 001-mvp

Fase 0 del plan. Cada punto separa **hecho verificado** (con URL, consultada el
13-12-2026) de **opinión**. Las decisiones completas están en los ADR de docs/adr/.

## R1. Plataforma y módulos de Expo SDK 58 → ADR 0001
- **Decisión:** Expo SDK 58, React Native Web, Expo Router con `web.output: "single"`.
- **Hecho:** expo-audio, expo-haptics, expo-document-picker, expo-sharing y
  expo-localization funcionan en Android y web y vienen en Expo Go. expo-file-system y
  expo-notifications no tienen versión web.
  (https://docs.expo.dev/versions/latest/sdk/)
- **Hecho:** las notificaciones locales siguen disponibles en Expo Go para Android.
  (https://docs.expo.dev/versions/latest/sdk/notifications/)
- **Opinión:** `single` simplifica el modo sin conexión. Con `static` habría que
  precachear el HTML de cada ruta.
- **Alternativas:** Flutter y PWA pura (ver ADR 0001).

## R2. Almacenamiento → ADR 0002
- **Decisión:** expo-sqlite en Android y web.
- **Hecho:** en web necesita WASM, cabeceras COOP/COEP y `wasm` en Metro, y no tiene
  búsqueda de texto completo. (https://docs.expo.dev/versions/latest/sdk/sqlite/)
- **Riesgo:** Safari y Firefox. La tarea T0 es una prueba técnica temprana; si falla, se
  usa IndexedDB detrás del mismo puerto.

## R3. Audio, grabación, sonidos y vibración → ADR 0003
- **Decisión:** expo-audio y expo-haptics.
- **Hecho:** en web graba con MediaRecorder (webm, y mp4 en Safari) y necesita HTTPS.
  `Audio.preload` da reproducción casi inmediata. No hay un evento documentado de llamada
  entrante. (https://docs.expo.dev/versions/latest/sdk/audio/)
- **Hecho:** en web, la vibración usa la Vibration API.
  (https://docs.expo.dev/versions/latest/sdk/haptics/)
- **Opinión:** el iPhone no vibra desde la web, así que la vibración es solo un extra.

## R4. Recordatorio diario (RF-18, RF-18.1)
- **Decisión:**
  - Android: notificación local diaria con `trigger DAILY`, entrega aproximada (sin
    alarmas exactas). El canal se crea antes de pedir permiso. Si ese día ya se estudió,
    se cancela la de hoy y se reprograma desde mañana.
  - Web: aviso dentro de la app al abrirla. La web no tiene notificaciones programadas,
    así que `ReminderPort.isSupported()` devuelve `false` y la spec ya lo admite como
    degradación.
- **Hecho:** en Android 13 y posteriores, el permiso no aparece sin un canal creado. En
  Android 14 y posteriores, las alarmas exactas están negadas por defecto.
  (https://docs.expo.dev/versions/latest/sdk/notifications/)

## R5. Respaldo exportar/importar (RF-12)
- **Decisión:**
  - Android: `File` en `Paths.cache` y `Sharing.shareAsync` para exportar;
    DocumentPicker y `File` para importar.
  - Web: `Blob` + `<a download>` para exportar; DocumentPicker con `asset.file.text()`
    para importar.
  - Todo detrás de `BackupPort`, con un adaptador `.web.ts`.
- **Hecho:** expo-file-system no tiene versión web, y expo-sharing en web no comparte
  archivos locales. (https://docs.expo.dev/versions/latest/sdk/filesystem/,
  https://docs.expo.dev/versions/latest/sdk/sharing/)

## R6. Build, actualizaciones y hosting → ADR 0004
- **Decisión:**
  - APK con EAS Build (perfil `preview` con `buildType: apk`).
  - EAS Update con `runtimeVersion: fingerprint`.
  - Web en Cloudflare Pages con `_headers`, y service worker con Workbox `generateSW`.
- **Hecho:** las actualizaciones se descargan solas en builds que no son de desarrollo
  si tienen canal. (https://docs.expo.dev/eas-update/getting-started/)
- **Hecho:** la clave de firma se descarga con `eas credentials`.
  (https://docs.expo.dev/app-signing/syncing-credentials/)

## R7. Pruebas y calidad → ADR 0005
- **Decisión:**
  - Jest 30 + jest-expo 58 + Testing Library RN 14 + fast-check 4 (un solo ejecutor).
  - Playwright + axe para la web.
  - dependency-cruiser 18 para la arquitectura.
  - eslint-config-expo 58 (configuración plana).
- **Hecho:** desde el SDK 58, jest-expo requiere Jest 30.
  (https://docs.expo.dev/develop/unit-testing/)
- **Hecho:** dependency-cruiser pide Node 22, 24 o 26 o superior, y el PC tiene 26.13.1.
- **Pendiente al instalar:** fijar la versión exacta de Playwright.

## R8. Estado de interfaz y módulos → ADR 0006
- **Decisión:** zustand 5 (MIT) para el estado de pantalla, contexto de React solo para
  inyectar casos de uso, y eventos de dominio en memoria.

## R9. Pipeline de contenido y voz → ADR 0007
- **Decisión:**
  - ofou/HSK3.0 (temario 2025, MIT), CC-CEDICT, Tatoeba y pypinyin con lista manual.
  - Voz: MeloTTS (MIT) o Kokoro v1.1-zh (Apache-2.0), elegida tras escucharlas.
- **Hecho:** MeloTTS no tiene cambios de código desde 2024 y en Windows recomienda
  Docker. (https://github.com/myshell-ai/MeloTTS)
- **Hecho:** pypinyin aplica los cambios de tono 3-3, 一 y 不, pero no el tono neutro por
  reglas. (https://pypinyin.readthedocs.io/)
- **Hecho:** Spark-TTS y F5-TTS tienen licencias no comerciales, así que se descartan.

## R10. Colores pendientes del design-system (calculados con la fórmula de WCAG)
| Token | Claro | Oscuro | Contraste mínimo obtenido |
|---|---|---|---|
| border-strong | #6F7C78 | #7D8A99 | 3,70 (claro) y 3,75 (oscuro) ≥ 3 |
| sello oscuro | — | #D9584C | 4,02 sobre bg y 3,43 sobre superficie ≥ 3. Texto del sello #1C2530 a 4,02 (texto grande ≥ 24 px: mínimo 3) |
| tono 1 | #9C2257 (baya, distinto de 朱砂) | #F08A7E (se mantiene) | 6,44 y ≥ 4,5 |
| tono 2 | #64449A (violeta, distinto de farol) | #B9A2F0 | 6,31 y 5,96 |

- **Opinión:** el tono se distingue además por la marca de tono y por la forma de la
  curva, nunca solo por el color (accesibilidad para daltónicos).
- **Pendiente:** el usuario debe ver los colores en pantalla antes de cerrarlos.

## R11. Vibración en iPhone (web)
- **Hecho:** expo-haptics en web depende de la Vibration API, y Safari en iOS no la
  implementa (opinión del investigador, coherente con MDN).
- **Decisión:** en el iPhone por web no hay vibración. La señal equivalente es visual
  (y sonora si está activada). No es un bloqueo, porque el objetivo principal es Android.

## Sin NEEDS CLARIFICATION abiertos
Quedan dos acciones del usuario, que no son dudas de diseño: crear las cuentas gratuitas
de Expo y Cloudflare, y aprobar (o no) la instalación de Docker o WSL2 para MeloTTS.
