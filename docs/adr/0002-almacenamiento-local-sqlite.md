# 0002 — Almacenamiento local: expo-sqlite en Android y web

**Estado:** propuesta (2026-12-13)

## Contexto
- Hay que guardar el progreso (tarjetas, respuestas, días, sellos, ajustes) de forma
  fiable y atómica (RNF-11), sin conexión (III) y con migraciones (IV).
- El contenido (≈ 400 ítems) es de solo lectura.

## Opciones
1. **expo-sqlite en ambas plataformas.**
   - (+) Transacciones reales y una sola implementación de los repositorios.
   - (−) En web necesita WASM, cabeceras COOP/COEP (`credentialless` / `same-origin`) y
     `wasm` en Metro, y no tiene búsqueda de texto completo.
   - Fuente: https://docs.expo.dev/versions/latest/sdk/sqlite/
2. **SQLite en Android + IndexedDB en web.**
   - (+) No necesita cabeceras especiales.
   - (−) Dos implementaciones y dos conjuntos de pruebas de contrato que mantener.
3. **AsyncStorage / clave-valor.**
   - (−) Sin transacciones; no cumple RNF-11.

## Decisión
- **Opción 1.** Repositorios detrás de los puertos de `contracts/puertos.md`.
- El contenido va como JSON empaquetado en la app y se carga en memoria (es pequeño). No
  se copia a SQLite en la v0.1.
- La web pide `navigator.storage.persist()` y recomienda instalarse.
- Si la prueba técnica de la tarea T0 muestra que SQLite web falla en Safari o Firefox,
  se pasa a la opción 2 sin tocar el dominio (gracias al puerto).

## Consecuencias
- El hosting web debe enviar COOP/COEP. Cloudflare Pages lo permite con `public/_headers`.
- COEP bloquea recursos externos sin CORP, así que fuentes y audio se sirven desde el
  mismo origen.
- Las migraciones van versionadas y con su prueba.
- Cómo se prueba: pruebas de contrato de cada repositorio y prueba de recarga y cierre en
  3 navegadores (RNF-07).
