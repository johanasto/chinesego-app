# 0004 — Actualizaciones, build de Android y hosting web

**Estado:** propuesta (2026-12-13)

## Contexto
- RF-17a: la app se actualiza sola desde la v0.1.
- RNF-08: la clave de firma se respalda.
- Costo cero.

## Decisión
- **Android**
  - EAS Build, perfil `preview` con `buildType: "apk"`.
  - EAS Update con un `channel` en ese perfil.
  - Política `runtimeVersion: { policy: "fingerprint" }`, para que una actualización de
    JavaScript nunca llegue a un APK con código nativo incompatible.
  - Fuentes: https://docs.expo.dev/build-reference/apk/ y
    https://docs.expo.dev/eas-update/runtime-versions/
- **Clave de firma**
  - La gestiona EAS (en servidores de Expo).
  - Tras el primer build se descarga con `eas credentials` → "Download credentials" y se
    guarda en 2 lugares fuera del repositorio. El `.gitignore` ya excluye `*.keystore`,
    `*.jks` y `.env`. Se añadirá `credentials.json`.
  - Fuente: https://docs.expo.dev/app-signing/syncing-credentials/
- **Web**
  - `npx expo export -p web`, y después Workbox `generateSW` sobre `dist/` (service
    worker con aviso "Nueva versión lista, reiniciar").
  - Hosting en **Cloudflare Pages** con `public/_headers` (COOP/COEP y caché).
  - Fuentes: https://docs.expo.dev/guides/progressive-web-apps/ y
    https://developers.cloudflare.com/pages/configuration/headers/
- **Plan gratuito**
  - EAS: 15 builds de Android al mes, y Update con 1.000 usuarios activos al mes. Nunca
    cobra en la cuenta gratuita.
  - Cloudflare Pages: 500 builds al mes, y archivos de hasta 25 MiB.

## Opciones descartadas
- Política `appVersion`: hay riesgo de olvidar subir la versión tras un cambio nativo.
- Vercel Hobby: solo uso no comercial.
- GitHub Pages: no permite cabeceras personalizadas, y sin ellas SQLite web no funciona.

## Consecuencias
- Hacen falta una cuenta de Expo y una de Cloudflare, ambas gratuitas y sin tarjeta.
  **El usuario debe crearlas él mismo.**
- Cómo se prueba: actualización de N a N+1 en el teléfono con datos reales (RP-06), y
  recarga de la web con el aviso.
