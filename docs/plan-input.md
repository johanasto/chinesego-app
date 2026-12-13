# Plan técnico — preferencias (justifícalas o propone alternativas en
# research.md)
- Cliente: Expo SDK 58 (React Native + React Native Web) + TypeScript +
  Expo Router. Fijar versiones exactas.
- Datos locales: SQLite (expo-sqlite) detrás de repositorios. En web:
  añadir wasm a Metro y enviar las cabeceras
  Cross-Origin-Embedder-Policy: credentialless y
  Cross-Origin-Opener-Policy: same-origin, en desarrollo y en el hosting.
  Sin búsqueda de texto completo en web.
- Dominio en TypeScript puro: FSRS (ts-fsrs v6, MIT), ritmo, sesiones,
  regla del 95 %, constancia semanal.
- Diseño: paquete interno de tokens con los temas claro y oscuro generado
  desde docs/design-system.md. Prohibido usar colores o fuentes sueltos
  (lo comprueba un test de lint).
- Animación: Reanimated + react-native-svg en la v0.1. react-native-skia
  desde la v0.2 (curvas de tono, tinta), cargado en web solo en las
  pantallas que lo usan (CanvasKit pesa ~2,9 MB). Sin Lottie. Rive solo
  desde la v1.0 ([NECESITA CLARIFICACIÓN: verificar las condiciones de
  publicación de Rive]).
- Trazos: @jamsch/react-native-hanzi-writer (MIT) en nativo y web, con
  hanzi-writer-data (Arphic PL).
- Sonidos de interfaz: expo-audio con archivos cortos precargados, detrás
  de un servicio "feedback" que consulta el estado del micrófono y del
  reproductor (silencio mientras graba o reproduce). Vibración:
  expo-haptics en Android; en web, sin vibración salvo que se verifique
  soporte ([NECESITA CLARIFICACIÓN: soporte de vibración en el PWA de
  iPhone]).
- Audio de entrada: expo-audio (useAudioStream, PCM en tiempo real en
  Android y web). Curva de tono: detección de la frecuencia fundamental
  (YIN o la librería pitchy) en el dispositivo. Plan B:
  react-native-audio-api (requiere build de desarrollo).
- Audio de salida (TTS): generado en lote una sola vez en el PC del
  desarrollador con un TTS local y libre (MeloTTS, MIT; alternativa:
  CosyVoice tras verificar la licencia de sus pesos). Azure Speech S0
  solo con permiso explícito del usuario (F0 no da derechos sobre el
  audio). Archivos Opus/AAC en Cloudflare R2 o Pages.
- Hosting: Cloudflare Pages (web, con archivo _headers) + R2 (audio).
  Evitar Vercel Hobby (no comercial).
- Actualizaciones: service worker con Workbox (generateSW sobre dist/
  después de expo export); EAS Update (plan gratuito) en Android desde la
  v0.1; paquetes de contenido con un manifest.json (versión + hash por
  archivo) y descarga diferencial desde la v0.2.
- Fuentes: script que recorta cada fuente a los caracteres de cada nivel,
  la renombra si su OFL reserva el nombre (LXGW WenKai, Noto) e incluye
  OFL.txt.
- Backend mínimo (desde la v0.2): Cloudflare Worker gratuito como proxy de
  las claves de voz y LLM, con límite de uso.
- v0.4 en adelante: Supabase (Auth + Postgres + RLS) detrás de los
  puertos. Ojo: el plan gratis pausa el proyecto tras 1 semana sin uso.
- LLM en la app detrás de una interfaz con respaldo: API gratuita que no
  use los datos del estudiante para entrenar → diálogos guionados sin
  conexión. Ollama + Qwen solo como herramienta del pipeline en el PC.
- Pipeline de contenido: temario HSK 2025 → CC-CEDICT (campos derivados
  aparte, CC BY-SA) → borradores con LLM → revisión con un segundo modelo
  (estado revisado-ia) → esquema → revisión humana por muestreo del 20 %
  → audio → recorte de fuentes → publicación versionada.
- Módulos: curriculum · review · speech · conversation · progress ·
  learner-pace · design-system · updates · platform (quota, auth, sync,
  entitlements).
