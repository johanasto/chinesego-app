// T068 (SC-004, RF-12): exportar → instalación limpia → importar reproduce el 100 % del
// progreso: repasos programados, ajustes, constancia, sellos, plan y sesiones.
import { composeServices, loadBundledContent, type AppServices } from '../../src/app-shell/composition';
import { createFakeFeedback } from '../../src/modules/design-system/feedback/fakeFeedback';
import { BACKUP_FORMAT, type BackupFile } from '../../src/modules/platform';
import { createFakeBackup } from '../../src/modules/platform/adapters/backup/fakeBackup';
import { createFixedClock, type FixedClock } from '../../src/modules/platform/adapters/fixedClock';
import { createInstall } from '../../src/modules/platform/adapters/persistence';
import { createFakeUpdates } from '../../src/modules/updates/adapters/fakeUpdates';
import { createFakeReminders } from '../../src/modules/platform/adapters/reminders/fakeReminders';
import { createSequentialIds } from '../../src/modules/platform/adapters/sequentialIds';
import { migrate } from '../../src/modules/platform/adapters/sqlite/migrations';
import { createFakeAudioPlayer } from '../../src/modules/speech/adapters/fakeAudioPlayer';
import { createFakeRecorder } from '../../src/modules/speech/adapters/fakeRecorder';
import { isOk, type LearnerId } from '../../src/shared';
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

const DAY_MS = 86_400_000;
const START = new Date(2026, 11, 14, 19, 0).getTime(); // lunes

type Device = {
  services: AppServices;
  clock: FixedClock;
  learner: LearnerId;
  files: ReturnType<typeof createFakeBackup>;
  db: Awaited<ReturnType<typeof createSqlJsDatabase>>;
};

const device = async (idPrefix: string, now = START): Promise<Device> => {
  const db = await createSqlJsDatabase();
  await migrate(db);
  const clock = createFixedClock(now);
  const files = createFakeBackup();
  const services = composeServices({
    db,
    clock,
    ids: createSequentialIds(idPrefix),
    content: loadBundledContent(),
    audio: createFakeAudioPlayer().player,
    recorder: createFakeRecorder().recorder,
    feedback: createFakeFeedback().feedback,
    backupFiles: files.port,
    contentVersion: 'prueba',
    updates: createFakeUpdates().updates,
    install: createInstall(),
    reminders: createFakeReminders(clock).reminders,
  });
  return { services, clock, files, db, learner: await services.auth.currentLearner() };
};

const studyToday = async ({ services, clock, learner }: Device) => {
  let session = await services.study.today(learner);
  let i = 0;
  while (session.status !== 'completed') {
    clock.advance(20_000);
    const rating = i++ % 5 === 0 ? 'again' : 'good'; // algunas falladas, para variar los repasos
    const result = await services.study.answer({ learnerId: learner, sessionId: session.id, index: session.cursor, rating, elapsedMs: 20_000 });
    if (!isOk(result)) throw new Error(result.error);
    session = result.value;
  }
};

/** Dos semanas de uso real: bienvenida con plan, ajustes cambiados y 10 días estudiados. */
const twoWeeksOfProgress = async () => {
  const a = await device('a');
  await a.services.onboarding.finish(a.learner, {
    startedFromZero: true,
    plan: { cue: 'cenar', place: 'el sofá', time: '21:00' },
    pace: 'relajado',
  });
  await a.services.settings.update(a.learner, { theme: 'oscuro', pinyinMode: 'desvanecido', minDaysPerWeek: 4, uiSounds: false });
  for (const day of [0, 1, 2, 4, 5, 7, 8, 9, 11, 13]) {
    a.clock.set(START + day * DAY_MS);
    await studyToday(a);
  }
  a.clock.set(START + 14 * DAY_MS);
  return a;
};

/** Todo lo que el estudiante ve de su progreso, para comparar dos dispositivos. */
const snapshot = async ({ services, learner }: Device) => {
  const { exportedAt: _e, learner: row, ...data } = await services.backup.build(learner);
  // Fechas propias de cada dispositivo: la del último respaldo y la protección ante un reloj
  // atrasado (toma la más reciente de los dos, a propósito).
  const { last_backup_at: _l, last_known_now: _k, ...learnerRow } = row;
  return {
    data: { ...data, learner: learnerRow },
    settings: await services.settings.get(learner),
    overview: await services.progress.overview(learner),
    plan: await services.onboarding.studyPlan(learner),
    pace: await services.pace.plan(learner),
    dueTomorrow: await services.study.dueTomorrow(learner),
    needsWelcome: await services.onboarding.needsWelcome(learner),
  };
};

describe('Respaldo: exportar e importar (US8)', () => {
  it('SC-004: en una instalación limpia se reproduce el 100 % del progreso', async () => {
    const a = await twoWeeksOfProgress();
    const exported = await a.services.backup.exportNow(a.learner);
    expect(exported).toEqual({ ok: true, value: { fileName: 'mandarin-de-calle-respaldo-2026-12-28.json' } });
    const [file] = a.files.exported;
    const parsed = JSON.parse(file!.contents) as BackupFile;
    expect(parsed.format).toBe(BACKUP_FORMAT);
    expect(parsed.cards.length).toBeGreaterThan(0);
    expect(parsed.days.length).toBe(10);

    // Otro teléfono, el mismo día, con otro identificador de estudiante.
    const b = await device('b', START + 14 * DAY_MS);
    expect(b.learner).not.toBe(a.learner);
    expect(await b.services.onboarding.needsWelcome(b.learner)).toBe(true);
    b.files.willPick(file!.contents);
    const picked = await b.services.backup.pick();
    if (!picked.ok) throw new Error(picked.error);
    expect(await b.services.backup.restore(b.learner, picked.value)).toEqual({ ok: true, value: undefined });

    const [before, after] = [await snapshot(a), await snapshot(b)];
    expect(after).toEqual(before);
    expect(after.overview.gamification?.consistency.consistentWeeks).toBeGreaterThan(0);
    expect(after.settings.theme).toBe('oscuro');

    // La sesión de hoy se compone igual en los dos (mismos repasos pendientes).
    const [todayA, todayB] = [await a.services.study.today(a.learner), await b.services.study.today(b.learner)];
    expect(todayB.activities).toEqual(todayA.activities);
  });

  it('exportar anota la fecha del respaldo; importar cuenta la del archivo', async () => {
    const a = await twoWeeksOfProgress();
    expect((await a.services.backup.status(a.learner)).reminderDue).toBe(true);
    await a.services.backup.exportNow(a.learner);
    expect(await a.services.backup.status(a.learner)).toEqual({ lastBackupAt: START + 14 * DAY_MS, reminderDue: false });

    const b = await device('b', START + 20 * DAY_MS);
    b.files.willPick(a.files.exported[0]!.contents);
    const picked = await b.services.backup.pick();
    if (!picked.ok) throw new Error(picked.error);
    await b.services.backup.restore(b.learner, picked.value);
    expect(await b.services.backup.status(b.learner)).toEqual({ lastBackupAt: START + 14 * DAY_MS, reminderDue: false });
    b.clock.set(START + 21 * DAY_MS);
    expect((await b.services.backup.status(b.learner)).reminderDue).toBe(true);
  });

  it('si el usuario cancela la hoja de compartir o falla, no se anota respaldo', async () => {
    const a = await twoWeeksOfProgress();
    a.files.failExport('write_failed');
    expect(await a.services.backup.exportNow(a.learner)).toEqual({ ok: false, error: 'write_failed' });
    expect((await a.services.backup.status(a.learner)).lastBackupAt).toBeNull();
  });

  it.each([
    ['dañado', '{"format": "mandarin-de-calle-backup", ', 'unreadable'],
    ['de otra app', '{"version": 3, "items": []}', 'invalid_schema'],
    ['de una versión más nueva', null, 'newer_format'],
    ['de más de 20 MB', ' '.repeat(20 * 1024 * 1024 + 1), 'too_large'],
  ])('un archivo %s se rechaza con su motivo y no toca nada', async (_name, contents, error) => {
    const a = await twoWeeksOfProgress();
    const before = await snapshot(a);
    await a.services.backup.exportNow(a.learner);
    const newer = JSON.stringify({ ...JSON.parse(a.files.exported[0]!.contents), formatVersion: 99 });
    a.files.willPick(contents ?? newer);
    expect(await a.services.backup.pick()).toEqual({ ok: false, error });
    expect({ ...(await snapshot(a)) }).toEqual(before);
  });

  it('si la escritura falla a medias, se deshace todo (una sola transacción)', async () => {
    const a = await twoWeeksOfProgress();
    await a.services.backup.exportNow(a.learner);
    const file = JSON.parse(a.files.exported[0]!.contents) as BackupFile;
    const b = await twoWeeksOfProgress();
    const before = await snapshot(b);
    // Un archivo que se saltó la validación: la última lista (sellos) trae un valor que SQLite
    // rechaza, cuando ya se habían escrito el estudiante, los ajustes y las tarjetas.
    const broken = { ...file, seals: [{ ...file.seals[0]!, progress: Number.NaN }] } as BackupFile;
    expect(await b.services.backup.restore(b.learner, broken)).toEqual({ ok: false, error: 'write_failed' });
    expect(await snapshot(b)).toEqual(before);
  });

  it('cancelar el selector no hace nada', async () => {
    const a = await device('a');
    a.files.willPick(null);
    expect(await a.services.backup.pick()).toEqual({ ok: false, error: 'cancelled' });
  });
});
