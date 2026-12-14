import { composeServices, loadBundledContent, type Infrastructure } from '../../src/app-shell/composition';
import { createFakeAudioPlayer } from '../../src/modules/speech/adapters/fakeAudioPlayer';
import { createFakeRecorder } from '../../src/modules/speech/adapters/fakeRecorder';
import { createFakeFeedback } from '../../src/modules/design-system/feedback/fakeFeedback';
import { createFakeBackup } from '../../src/modules/platform/adapters/backup/fakeBackup';
import { createInstall } from '../../src/modules/platform/adapters/persistence';
import { createFakeUpdates } from '../../src/modules/updates/adapters/fakeUpdates';
import { createFakeReminders } from '../../src/modules/platform/adapters/reminders/fakeReminders';
import { createFixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { createSqlJsDatabase } from '../support/sqlJsDatabase';

jest.mock('expo-sqlite', () => ({}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'x' }));
jest.mock('expo-audio', () => ({}));
jest.mock('expo-file-system', () => ({}));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: {} }));
jest.mock('expo-notifications', () => ({ setNotificationHandler: jest.fn() }));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-document-picker', () => ({}));
jest.mock('expo-updates', () => ({}));

const infra = async (): Promise<Infrastructure> => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  const clock = createFixedClock(1_000);
  return {
    db,
    clock,
    reminders: createFakeReminders(clock).reminders,
    ids: createSequentialIds('learner'),
    content: loadBundledContent(),
    audio: createFakeAudioPlayer().player,
    recorder: createFakeRecorder().recorder,
    feedback: createFakeFeedback().feedback,
    backupFiles: createFakeBackup().port,
    contentVersion: 'prueba',
    updates: createFakeUpdates().updates,
    install: createInstall(),
  };
};

describe('raíz de composición', () => {
  it('crea el estudiante local una sola vez y siempre devuelve el mismo', async () => {
    const base = await infra();
    const { db } = base;
    const services = composeServices(base);

    const first = await services.auth.currentLearner();
    const second = await services.auth.currentLearner();

    expect(first).toBe('learner-1');
    expect(second).toBe(first);
    expect((await db.all('SELECT id FROM learner;')).length).toBe(1);
  });

  it('dos peticiones simultáneas en la primera apertura crean un solo estudiante', async () => {
    const base = await infra();
    const { db } = base;
    const services = composeServices(base);

    const [a, b] = await Promise.all([services.auth.currentLearner(), services.auth.currentLearner()]);

    expect(a).toBe(b);
    expect((await db.all('SELECT id FROM learner;')).length).toBe(1);
  });

  it('el contenido incluido carga y la sesión de hoy se compone de punta a punta', async () => {
    const services = composeServices(await infra());
    const learner = await services.auth.currentLearner();
    const session = await services.study.today(learner);
    expect(session.activities.length).toBeGreaterThan(0);
  });
});
