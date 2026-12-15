// API pública del módulo "speech": audio del contenido y grabación de la voz del estudiante (US5).
export { clampRate, type AudioError, type AudioPlayerPort } from './ports/audioPlayer';
export type { MicPermission, Recording, RecorderError, RecorderPort } from './ports/recorder';
export { hasRecording, nextRecordingState, type RecordingEvent, type RecordingState } from './domain/recording';
export { pickVoice } from './domain/voice';
export { VoicePicker, type ListenResult } from './ui/VoicePicker';
