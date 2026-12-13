# 0003 — Audio: reproducción, grabación, sonidos de interfaz y vibración

**Estado:** propuesta (2026-12-13)

## Contexto
- Hay que reproducir audio pregrabado y grabar al usuario (RF-07a), en Android y en web.
- Hay sonidos de interfaz que deben callarse mientras se graba o suena audio de estudio
  (RNF-09).
- La curva de tono en vivo llega en la v0.2 (decisión del usuario).

## Opciones
1. **expo-audio (SDK 58)** para todo.
   - Reproducción, grabación (en web usa MediaRecorder, formato webm o mp4 según el
     navegador) y `Audio.preload` para sonidos cortos.
   - Funciona en Android y web, incluido Expo Go.
   - En la v0.2 aporta `useAudioStream` para la curva de tono.
   - Fuente: https://docs.expo.dev/versions/latest/sdk/audio/
2. react-native-audio-api: más control, pero necesita un build de desarrollo. Queda como
   plan B de la v0.2.

## Decisión
- **expo-audio.** `FeedbackPort` consulta `isRecording()` y `isPlaying()` antes de cada
  sonido.
- Vibración con **expo-haptics** (`performAndroidHapticsAsync` en Android). En web es
  solo un "mejor esfuerzo": el iPhone no vibra desde la web, y por eso nada depende de la
  vibración.
- Interrupciones: no hay un evento de llamada documentado. Se detectan con `AppState` y
  el estado del grabador o reproductor; una grabación interrumpida pasa a `idle`.
- No se asume un formato fijo de grabación en web: la grabación solo vive en memoria y
  se descarta.

## Consecuencias
- Sin dependencias nativas extra en la v0.1.
- Cómo se prueba:
  - tabla de decisión del `FeedbackPort` (silencio, ajustes, grabando, reproduciendo)
  - transiciones de estado de la grabación
  - pruebas manuales en el teléfono (latencia del audio < 0,5 s)
