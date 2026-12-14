// T064 (RF-12, RNF-12): validar un respaldo antes de tocar nada.
import * as fc from 'fast-check';

import {
  BACKUP_FORMAT,
  CURRENT_FORMAT_VERSION,
  MAX_BACKUP_BYTES,
  backupReminderDue,
  parseBackupText,
  validateBackup,
  type BackupFile,
} from './backup';

const valid = (): BackupFile => ({
  format: BACKUP_FORMAT,
  formatVersion: CURRENT_FORMAT_VERSION,
  exportedAt: '2026-12-14T19:00:00.000Z',
  appVersion: '0.1.0',
  contentVersion: '0.0.1',
  learner: {
    created_at: 1,
    started_from_zero: 1,
    plan_json: '{"cue":"comer","place":"casa","time":"14:00"}',
    last_backup_at: null,
    last_known_now: 2,
    onboarded_at: 3,
  },
  settings: { theme: 'oscuro', pace: 'relajado' },
  cards: [
    {
      item_id: 'c001', state: 'review', due: 10, stability: 2.5, difficulty: 5.1, reps: 3, lapses: 0,
      scheduled_days: 2, learning_steps: 0, last_review: 5, suspended: 0, success_count: 2,
    },
  ],
  logs: [
    { id: 'log1', item_id: 'c001', exercise_type: 'audio_to_meaning', rating: 'good', reviewed_at: 5, elapsed_ms: 1200, session_id: 's1' },
  ],
  sessions: [
    {
      id: 's1', study_date: '2026-12-14', activities_json: '[]', cursor: 0, status: 'completed',
      started_at: 4, completed_at: 6, updated_at: 6,
    },
  ],
  days: [{ date: '2026-12-14', reviews: 1, minutes: 0.5, spoken_seconds: 0 }],
  seals: [{ unit_id: 'hsk1-u01', status: 'in_progress', progress: 0.5, stamped_at: null }],
  itemProgress: [{ item_id: 'c001', learned_on: '2026-12-14', recalled: 0 }],
});

const errorOf = (raw: unknown) => {
  const result = validateBackup(raw);
  return result.ok ? null : result.error;
};

describe('validateBackup', () => {
  it('acepta un respaldo válido tal cual', () => {
    expect(validateBackup(valid())).toEqual({ ok: true, value: valid() });
  });

  it('acepta listas vacías y un estudiante sin plan', () => {
    const file = { ...valid(), cards: [], logs: [], sessions: [], days: [], seals: [], itemProgress: [] };
    file.learner = { ...file.learner, plan_json: null, onboarded_at: null };
    expect(validateBackup(file).ok).toBe(true);
  });

  it.each([
    ['no es un objeto', 'hola'],
    ['null', null],
    ['es una lista', []],
    ['de otra app', { ...valid(), format: 'otra-app' }],
    ['sin versión de formato', { ...valid(), formatVersion: undefined }],
    ['versión 0', { ...valid(), formatVersion: 0 }],
    ['versión con decimales', { ...valid(), formatVersion: 1.5 }],
  ])('rechaza un archivo que no es un respaldo: %s', (_name, raw) => {
    expect(errorOf(raw)).toBe('invalid_schema');
  });

  it('rechaza una versión de formato más nueva que la app', () => {
    expect(errorOf({ ...valid(), formatVersion: CURRENT_FORMAT_VERSION + 1 })).toBe('newer_format');
  });

  it('un campo de más en la raíz o en una fila se rechaza (no se guarda lo que no conocemos)', () => {
    expect(errorOf({ ...valid(), extra: 1 })).toBe('invalid_schema');
    const file = valid();
    expect(errorOf({ ...file, cards: [{ ...file.cards[0], extra: 1 }] })).toBe('invalid_schema');
    expect(errorOf({ ...file, learner: { ...file.learner, id: 'otro' } })).toBe('invalid_schema');
  });

  it('un campo que falta se rechaza', () => {
    const file = valid();
    const { due: _due, ...card } = file.cards[0]!;
    expect(errorOf({ ...file, cards: [card] })).toBe('invalid_schema');
    expect(errorOf({ ...file, days: undefined })).toBe('invalid_schema');
  });

  it.each([
    ['texto donde va un número', (f: BackupFile) => ({ ...f, cards: [{ ...f.cards[0], due: '10' }] })],
    ['entero con decimales', (f: BackupFile) => ({ ...f, cards: [{ ...f.cards[0], reps: 1.5 }] })],
    ['número negativo', (f: BackupFile) => ({ ...f, logs: [{ ...f.logs[0], elapsed_ms: -1 }] })],
    ['valor fuera de la lista', (f: BackupFile) => ({ ...f, cards: [{ ...f.cards[0], state: 'perdida' }] })],
    ['0/1 con otro valor', (f: BackupFile) => ({ ...f, cards: [{ ...f.cards[0], suspended: 2 }] })],
    ['progreso mayor que 1', (f: BackupFile) => ({ ...f, seals: [{ ...f.seals[0], progress: 1.2 }] })],
    ['fecha mal escrita', (f: BackupFile) => ({ ...f, days: [{ ...f.days[0], date: '14/12/2026' }] })],
    ['fecha imposible', (f: BackupFile) => ({ ...f, days: [{ ...f.days[0], date: '2026-02-30' }] })],
    ['JSON interno roto', (f: BackupFile) => ({ ...f, sessions: [{ ...f.sessions[0], activities_json: '[{' }] })],
    ['null donde no se admite', (f: BackupFile) => ({ ...f, learner: { ...f.learner, created_at: null } })],
    ['NaN o infinito', (f: BackupFile) => ({ ...f, days: [{ ...f.days[0], minutes: Infinity }] })],
    ['ajustes que no son un objeto', (f: BackupFile) => ({ ...f, settings: 'oscuro' })],
    ['una lista que no es lista', (f: BackupFile) => ({ ...f, cards: {} })],
    ['fecha de exportación inválida', (f: BackupFile) => ({ ...f, exportedAt: 'ayer' })],
    ['clave repetida', (f: BackupFile) => ({ ...f, cards: [f.cards[0], f.cards[0]] })],
    ['dos sesiones el mismo día', (f: BackupFile) => ({ ...f, sessions: [f.sessions[0], { ...f.sessions[0], id: 's2' }] })],
  ])('rechaza tipos incorrectos: %s', (_name, change) => {
    expect(errorOf(change(valid()))).toBe('invalid_schema');
  });

  describe('versiones anteriores (mecanismo de conversión)', () => {
    // Hoy solo existe la versión 1; se prueba el mecanismo con una "versión 2" de prueba.
    const v2 = { current: 2, migrations: { 1: (old: Record<string, unknown>) => ({ ...old, formatVersion: 2 }) } };

    it('un archivo de la versión anterior se convierte a la actual', () => {
      const result = validateBackup(valid(), v2);
      expect(result.ok && result.value.formatVersion).toBe(2);
    });

    it('si falta un paso de conversión, se rechaza', () => {
      expect(validateBackup({ ...valid(), formatVersion: 1 }, { current: 3, migrations: v2.migrations })).toEqual({
        ok: false,
        error: 'invalid_schema',
      });
    });
  });

  it('fuzzing: cualquier dato raro se rechaza o se acepta, pero nunca rompe', () => {
    fc.assert(
      fc.property(fc.jsonValue(), (raw) => {
        const result = validateBackup(raw);
        expect(typeof result.ok).toBe('boolean');
      }),
      { numRuns: 500 },
    );
  });

  it('fuzzing: cambiar un campo de un respaldo válido por un valor cualquiera nunca rompe', () => {
    const file = valid() as unknown as Record<string, unknown>;
    fc.assert(
      fc.property(fc.constantFrom(...Object.keys(file)), fc.anything(), (key, value) => {
        const result = validateBackup({ ...file, [key]: value });
        if (result.ok) expect(result.value.format).toBe(BACKUP_FORMAT);
      }),
      { numRuns: 500 },
    );
  });
});

describe('parseBackupText', () => {
  const text = () => JSON.stringify(valid());

  it('lee un texto válido', () => {
    expect(parseBackupText(text()).ok).toBe(true);
  });

  it('20 MB justos pasan el límite; un byte más no', () => {
    const base = text();
    const exact = base.slice(0, -1) + ' '.repeat(MAX_BACKUP_BYTES - new TextEncoder().encode(base).length) + '}';
    expect(new TextEncoder().encode(exact).length).toBe(MAX_BACKUP_BYTES);
    expect(parseBackupText(exact).ok).toBe(true);
    expect(parseBackupText(`${exact} `)).toEqual({ ok: false, error: 'too_large' });
  });

  it('cuenta bytes, no letras (los hanzi ocupan 3 bytes)', () => {
    const hanzi = '汉'.repeat(Math.ceil(MAX_BACKUP_BYTES / 3) + 1);
    expect(parseBackupText(hanzi)).toEqual({ ok: false, error: 'too_large' });
  });

  it.each(['', '{', 'no es json', '{"format": }'])('JSON roto → unreadable: %p', (broken) => {
    expect(parseBackupText(broken)).toEqual({ ok: false, error: 'unreadable' });
  });

  it('JSON válido pero de otra cosa → invalid_schema', () => {
    expect(parseBackupText('{"hola": 1}')).toEqual({ ok: false, error: 'invalid_schema' });
  });
});

describe('backupReminderDue (RF-20)', () => {
  const DAY = 86_400_000;
  it('sin respaldo nunca: avisa a los 7 días de empezar', () => {
    expect(backupReminderDue({ lastBackupAt: null, createdAt: 0, now: 7 * DAY - 1 })).toBe(false);
    expect(backupReminderDue({ lastBackupAt: null, createdAt: 0, now: 7 * DAY })).toBe(true);
  });
  it('con respaldo: avisa 7 días después del último', () => {
    expect(backupReminderDue({ lastBackupAt: 10 * DAY, createdAt: 0, now: 16 * DAY })).toBe(false);
    expect(backupReminderDue({ lastBackupAt: 10 * DAY, createdAt: 0, now: 17 * DAY })).toBe(true);
  });
  it('reloj atrasado (respaldo "en el futuro"): no avisa', () => {
    expect(backupReminderDue({ lastBackupAt: 20 * DAY, createdAt: 0, now: 5 * DAY })).toBe(false);
  });
});
