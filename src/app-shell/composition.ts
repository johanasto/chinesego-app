// Raíz de composición (ADR 0006): el único lugar que conoce los adaptadores concretos.
// Las pantallas reciben los servicios por contexto; las pruebas pasan dobles.
import appConfig from '../../app.json';
import devPack from '../../content/packs/dev/pack.json';
import type { ContentRepository } from '../modules/curriculum';
import { loadJsonContentRepository, type ContentPackData } from '../modules/curriculum/adapters/jsonContentRepository';
import {
  createItemQuery,
  createOnboardingService,
  createPaceService,
  createSettingsService,
  createStudyService,
  skipReminderOnCompletion,
  type ItemQuery,
  type OnboardingService,
  type SettingsService,
  type PaceService,
  type StudyEvents,
  type StudyService,
} from '../modules/learner-pace';
import {
  createSqliteLearnerRepository,
  createSqliteSessionRepository,
  createSqliteSettingsRepository,
} from '../modules/learner-pace/adapters/sqliteLearnerPaceRepositories';
import { createLocalAuth, everythingIncluded, noSync } from '../modules/platform/adapters/localAccount';
import { createReminders } from '../modules/platform/adapters/reminders/reminders';
import { randomIds } from '../modules/platform/adapters/randomIds';
import { openExpoSqliteDatabase } from '../modules/platform/adapters/sqlite/expoSqliteDatabase';
import { migrate } from '../modules/platform/adapters/sqlite/migrations';
import { systemClock } from '../modules/platform/adapters/systemClock';
import { createBackupFiles } from '../modules/platform/adapters/backup/backup';
import { createInstall, createPersistence } from '../modules/platform/adapters/persistence';
import {
  createBackupService,
  type BackupPort,
  type BackupService,
  type AuthPort,
  type ClockPort,
  type EntitlementsPort,
  type IdPort,
  type InstallPort,
  type ReminderPort,
  type SqlDatabase,
  type SyncPort,
} from '../modules/platform';
import { createProgressService, trackProgress, type ProgressService } from '../modules/progress';
import { createSqliteProgressRepository } from '../modules/progress/adapters/sqliteProgressRepository';
import { createSqliteReviewCardRepository } from '../modules/review/adapters/sqliteReviewCardRepository';
import { createFeedback, type FeedbackPort } from '../modules/design-system';
import { createExpoHaptics, createExpoSounds } from '../modules/design-system/feedback/expoFeedbackOutputs';
import type { AudioPlayerPort, RecorderPort } from '../modules/speech';
import type { UpdatePort } from '../modules/updates';
import { createUpdates } from '../modules/updates/adapters/updates';
import { createExpoAudioPlayer } from '../modules/speech/adapters/expoAudioPlayer';
import { createExpoRecorder } from '../modules/speech/adapters/expoRecorder';
import { asLearnerId, createEventBus, type EventBus, type LearnerId } from '../shared';

export type AppServices = {
  readonly clock: ClockPort;
  readonly ids: IdPort;
  readonly db: SqlDatabase;
  readonly auth: AuthPort;
  readonly sync: SyncPort;
  readonly entitlements: EntitlementsPort;
  readonly content: ContentRepository;
  readonly audio: AudioPlayerPort;
  readonly recorder: RecorderPort;
  /** Sonidos y vibración de la interfaz (US7). */
  readonly feedback: FeedbackPort;
  readonly events: EventBus<StudyEvents>;
  readonly study: StudyService;
  readonly items: ItemQuery;
  readonly pace: PaceService;
  readonly reminders: ReminderPort;
  readonly onboarding: OnboardingService;
  readonly settings: SettingsService;
  /** La app se actualiza sola (US9). */
  readonly updates: UpdatePort;
  /** Sugerir instalar la web (RNF-01). */
  readonly install: InstallPort;
  /** Exportar e importar todo el progreso (US8). */
  readonly backup: BackupService;
  readonly progress: ProgressService;
};

export type Infrastructure = Pick<AppServices, 'clock' | 'ids' | 'db' | 'content' | 'audio' | 'recorder' | 'feedback' | 'reminders' | 'updates' | 'install'> & {
  /** Archivos de respaldo: hoja de compartir o descarga (US8). */
  readonly backupFiles: BackupPort;
  /** Versión del contenido incluido, para el archivo de respaldo. */
  readonly contentVersion: string;
};

/** Arma los servicios a partir de la infraestructura (real o de prueba). */
export const composeServices = (infra: Infrastructure): AppServices => {
  // Se guarda la promesa para que dos peticiones simultáneas no creen dos estudiantes.
  let learner: Promise<LearnerId> | undefined;
  const currentLearner = () => {
    learner ??= ensureLocalLearner(infra).catch((error: unknown) => {
      learner = undefined;
      throw error;
    });
    return learner;
  };
  const events = createEventBus<StudyEvents>();
  const cards = createSqliteReviewCardRepository(infra.db);
  const settings = createSqliteSettingsRepository(infra.db);
  const sessions = createSqliteSessionRepository(infra.db);
  const study = createStudyService({ clock: infra.clock, ids: infra.ids, content: infra.content, cards, sessions, settings, events });
  const items = createItemQuery({ content: infra.content, cards, settings });
  const pace = createPaceService({ clock: infra.clock, content: infra.content, cards, settings, study });
  const onboarding = createOnboardingService({
    clock: infra.clock,
    ids: infra.ids,
    content: infra.content,
    cards,
    learners: createSqliteLearnerRepository(infra.db),
    sessions,
    settings,
    reminders: infra.reminders,
    study,
  });
  const settingsService = createSettingsService({
    settings,
    content: infra.content,
    cards,
    study,
    refreshReminder: onboarding.refreshReminder,
  });
  skipReminderOnCompletion(events, infra.reminders);
  const progressRepository = createSqliteProgressRepository(infra.db);
  trackProgress(events, { progress: progressRepository, content: infra.content });
  const progress = createProgressService({ clock: infra.clock, content: infra.content, progress: progressRepository, settings });
  const backup = createBackupService({
    db: infra.db,
    clock: infra.clock,
    port: infra.backupFiles,
    appVersion: APP_VERSION,
    contentVersion: infra.contentVersion,
  });
  return {
    ...infra,
    backup,
    auth: createLocalAuth(currentLearner),
    sync: noSync,
    entitlements: everythingIncluded,
    events,
    study,
    items,
    pace,
    onboarding,
    settings: settingsService,
    progress,
  };
};

/**
 * Contenido de la v0.1 en desarrollo: el paquete generado desde la semilla (sin audio).
 * Se sustituirá por el paquete real de HSK 1 cuando exista (Fase 4).
 */
/** Versión de la app (app.json). */
export const APP_VERSION: string = appConfig.expo.version;

/** Versión del paquete de contenido incluido en la app. */
export const BUNDLED_CONTENT_VERSION: string = devPack.version;

export const loadBundledContent = (): ContentRepository => {
  const result = loadJsonContentRepository(devPack as ContentPackData);
  if (!result.ok) throw new Error(`El contenido incluido no es válido: ${JSON.stringify(result.error)}`);
  return result.value;
};

/** Infraestructura real del teléfono o la web: abre SQLite y aplica migraciones. */
export const createProductionServices = async (): Promise<AppServices> => {
  const db = await openExpoSqliteDatabase();
  await migrate(db);
  // RNF-07: en la web, que el navegador no borre los datos por falta de espacio.
  void createPersistence().requestPersistent();
  // Aún no hay archivos de audio empaquetados: el reproductor responde "missing_audio".
  const audio = createExpoAudioPlayer(() => null, 'kokoro-zf001');
  const recorder = createExpoRecorder();
  // RNF-09: la interfaz calla mientras se graba o suena el estudio. El modo silencio del
  // teléfono no se puede leer con Expo: se controla con el interruptor "Sonidos" (bitácora).
  const feedback = createFeedback({
    sounds: createExpoSounds(),
    haptics: createExpoHaptics(),
    signals: { recording: () => recorder.isRecording(), studyAudioPlaying: () => audio.isPlaying(), silentMode: () => false },
  });
  return composeServices({
    db,
    clock: systemClock,
    ids: randomIds,
    content: loadBundledContent(),
    audio,
    recorder,
    feedback,
    reminders: createReminders(systemClock),
    backupFiles: createBackupFiles(),
    updates: createUpdates(),
    install: createInstall(),
    contentVersion: BUNDLED_CONTENT_VERSION,
  });
};

// El estudiante local se crea la primera vez (data-model.md §2, Learner).
const ensureLocalLearner = async ({ db, clock, ids }: Infrastructure): Promise<LearnerId> => {
  const existing = await db.first<{ id: string }>('SELECT id FROM learner LIMIT 1;');
  if (existing) return asLearnerId(existing.id);
  const id = ids.newId();
  const now = clock.now();
  await db.run(
    'INSERT INTO learner (id, created_at, started_from_zero, last_known_now) VALUES (?, ?, 1, ?);',
    [id, now, now],
  );
  return asLearnerId(id);
};
