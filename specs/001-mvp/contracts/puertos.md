# Contrato: puertos (interfaces internas)

Los puertos los define el dominio o la aplicación; los adaptadores los implementan.
Cada puerto tiene **una prueba de contrato** que pasan tanto su adaptador real como su
doble de prueba (principio de Liskov; docs/estrategia-pruebas.md §4).

Firmas en TypeScript conceptual: `Result<T, E>` = éxito con `T` o error tipado `E`.

```ts
// platform
interface ClockPort { now(): Instant; today(): LocalDate }            // nunca Date.now() en el dominio
interface IdPort { newId(): string }

// review
interface ReviewCardRepository {
  getDue(learnerId: LearnerId, until: Instant): Promise<ReviewCard[]>   // la más atrasada primero
  get(learnerId: LearnerId, itemId: ItemId): Promise<ReviewCard | null>
  listSeenItemIds(learnerId: LearnerId): Promise<Set<ItemId>>          // para elegir nuevos (T032)
  listRecentNotDue(learnerId: LearnerId, after: Instant, limit: number): Promise<ReviewCard[]> // práctica oral
  saveAnswer(card: ReviewCard, log: ReviewLog): Promise<Result<void, StorageError>> // atómico (RNF-11)
  setSuspended(learnerId: LearnerId, itemIds: ItemId[], suspended: boolean): Promise<void>
  listAnswers(sessionId: SessionId): Promise<ReviewLog[]>              // avance real de la sesión
}

// curriculum (solo lectura). Elegir los ítems nuevos de un estudiante combina contenido y
// repaso: es un caso de uso de learner-pace, no parte de este puerto (decisión de T024).
interface ContentRepository {
  getItem(id: ItemId): Promise<Item | null>
  listItems(level: Level): Promise<readonly Item[]>     // en orden de estudio
  listUnits(level: Level): Promise<readonly Unit[]>
  contentVersion(): Promise<string>
}

// platform: base de datos (ADR 0002). expo-sqlite en la app; sql.js en las pruebas.
interface SqlDatabase {
  run / all / first / exec
  transaction<T>(work: (tx) => Promise<T>): Promise<T>  // todo o nada (RNF-11)
}

// learner-pace / progress
interface LearnerRepository { get(id: LearnerId): Promise<Learner | null>; save(l: Learner): Promise<void> }
interface SettingsRepository { get(id: LearnerId): Promise<Settings>; save(id: LearnerId, s: Settings): Promise<void> }
// T032: en vez de getForDate, la última sesión usada. Así se retoma tras medianoche una
// sesión sin terminar (ventana de 3 h) sin buscar por fecha.
interface SessionRepository { get(id: SessionId): Promise<StudySession | null>; latest(id: LearnerId): Promise<StudySession | null>; save(s: StudySession): Promise<void> }
// T055: una respuesta cambia día, ítem y sellos a la vez: se guardan juntos (RNF-11).
interface ProgressRepository {
  record(id: LearnerId, change: { date: LocalDate; delta: StudyDayDelta; item: ItemProgress; seals: SealState[] }): Promise<void>
  latestDay(id: LearnerId): Promise<LocalDate | null>       // reloj atrasado: fecha más reciente conocida
  listDays(id: LearnerId, from: LocalDate, to: LocalDate): Promise<StudyDay[]>
  itemProgress(id: LearnerId): Promise<Map<ItemId, ItemProgress>>  // ItemProgress = { itemId, learnedOn, recalled }
  getSeals(id: LearnerId): Promise<SealState[]>
}

// speech
interface AudioPlayerPort {                            // AudioError: missing_audio | playback_failed
  play(ref: AudioRef, opts: { rate: number }): Promise<Result<void, AudioError>>
  playRecording(uri: string): Promise<Result<void, AudioError>>  // la voz del estudiante, a velocidad 1 (RF-07a)
  stop(): void
  isPlaying(): boolean
}
interface RecorderPort {
  permission(): Promise<'granted' | 'denied' | 'undetermined'>
  start(): Promise<Result<void, RecorderError>>      // RecorderError: denied | busy | interrupted
  stop(): Promise<Result<Recording, RecorderError>>
  isRecording(): boolean
  onInterrupted(cb: () => void): Unsubscribe
  discard(recording: Recording): Promise<void>      // RF-07a.1: borra archivo o blob; nunca falla
}
// Recording = { uri: string; durationMs: number }  (temporal, sin base de datos)

// design-system (feedback de interfaz)
interface FeedbackPort {                              // consulta AudioPlayerPort y RecorderPort (inyectados como señales)
  cue(kind: 'correct' | 'wrong' | 'seal' | 'session_done'): void  // callado si se graba o suena audio de estudio (RNF-09)
  configure(prefs: { uiSounds: boolean; haptics: boolean }): void  // interruptores de Ajustes (T060)
}

// platform
interface ReminderPort {
  // T047: programa avisos de fecha para los próximos 14 días (id con la fecha) en vez de
  // `trigger DAILY`, para poder saltar solo el de hoy aunque la app se haya reiniciado.
  schedule(time: 'HH:MM', text: ReminderText, opts?: { fromTomorrow?: boolean }): Promise<Result<void, ReminderError>>
  skipToday(): Promise<void>                          // RF-18.1
  cancel(): Promise<void>
  isSupported(): boolean                              // en web puede ser false → recordatorio dentro de la app
}
interface BackupPort {
  exportTo(fileName: string, contents: string): Promise<Result<void, BackupError>>   // el texto lo arma la aplicación
  pickAndRead(): Promise<Result<string, BackupError>>   // > 20 MB → too_large sin leer; el contenido se valida después, fuera del adaptador
}
interface PersistencePort { requestPersistent(): Promise<boolean> }   // web: storage.persist(); Android: true
interface InstallPort { hint(): 'installed' | 'prompt' | 'ios' | 'browser_menu'; prompt(): Promise<boolean>; onChange(cb): Unsubscribe }   // sugerir instalar la web (RNF-01)
interface UpdatePort { status(): UpdateStatus; check(): Promise<void>; applyAndRestart(): Promise<void>; onStatusChange(cb): Unsubscribe }   // status es síncrono: se lee sin red (RF-17c)

// v0.1: implementaciones vacías, listas para v0.4 (principio IV)
interface AuthPort { currentLearner(): Promise<LearnerId> }       // local: el único estudiante
interface SyncPort { sync(): Promise<Result<void, 'not_available'>> }
interface EntitlementsPort { has(feature: string): boolean }      // local: siempre true
```

Errores tipados (sin excepciones para lo esperable):
- `StorageError = 'quota_exceeded' | 'io_error'`
- `AudioError = 'missing_file' | 'decode_error'`
- `BackupError = 'cancelled' | 'too_large' | 'unreadable' | 'invalid_schema' | 'newer_format' | 'write_failed'` (`write_failed`: no se pudo crear el archivo o la escritura en SQLite se deshizo)
- `ReminderError = 'permission_denied' | 'unsupported'`
