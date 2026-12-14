// Contrato de BackupPort (T066): el adaptador de Android (con los módulos de Expo
// simulados) y el doble se comportan igual: cancelar, límite de 20 MB sin leer, leer y exportar.
import { createBackupFiles } from '../../src/modules/platform/adapters/backup/backup';
import { createFakeBackup } from '../../src/modules/platform/adapters/backup/fakeBackup';
import type { BackupPort } from '../../src/modules/platform';

const mockFs = {
  files: new Map<string, string>(),
  reads: 0,
  shared: [] as string[],
  sharingAvailable: true,
  pick: null as null | { uri: string; size?: number },
};

jest.mock('expo-file-system', () => {
  class MockFile {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
    }
    get exists() {
      return mockFs.files.has(this.uri);
    }
    get size() {
      return mockFs.files.get(this.uri)?.length ?? null;
    }
    create() {
      mockFs.files.set(this.uri, '');
    }
    delete() {
      mockFs.files.delete(this.uri);
    }
    async write(content: string) {
      mockFs.files.set(this.uri, content);
    }
    async text() {
      mockFs.reads += 1;
      const value = mockFs.files.get(this.uri);
      if (value === undefined) throw new Error('no existe');
      return value;
    }
  }
  return { File: MockFile, Paths: { cache: { uri: 'cache:' } } };
});
jest.mock('expo-sharing', () => ({
  isAvailableAsync: async () => mockFs.sharingAvailable,
  shareAsync: async (uri: string) => void mockFs.shared.push(uri),
}));
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: async () =>
    mockFs.pick ? { canceled: false, assets: [{ name: 'r.json', ...mockFs.pick }] } : { canceled: true, assets: null },
}));

type Harness = {
  port: BackupPort;
  /** El usuario elige un archivo con este texto (o cancela con null). */
  choose(contents: string | null): void;
  exported(): string[];
};

const android = (): Harness => {
  mockFs.files.clear();
  mockFs.shared = [];
  mockFs.reads = 0;
  mockFs.pick = null;
  return {
    port: createBackupFiles(),
    choose: (contents) => {
      if (contents === null) mockFs.pick = null;
      else {
        mockFs.files.set('picked', contents);
        mockFs.pick = { uri: 'picked', size: contents.length };
      }
    },
    exported: () => mockFs.shared.map((uri) => mockFs.files.get(uri) ?? ''),
  };
};

const fake = (): Harness => {
  const f = createFakeBackup();
  return { port: f.port, choose: f.willPick, exported: () => f.exported.map((e) => e.contents) };
};

describe.each([
  ['Android (expo-file-system + expo-sharing + expo-document-picker)', android],
  ['doble de prueba', fake],
])('BackupPort: %s', (_name, make) => {
  it('exporta el texto tal cual', async () => {
    const h = make();
    expect(await h.port.exportTo('respaldo.json', '{"a":1}')).toEqual({ ok: true, value: undefined });
    expect(h.exported()).toEqual(['{"a":1}']);
  });

  it('si el usuario cancela el selector → cancelled', async () => {
    const h = make();
    h.choose(null);
    expect(await h.port.pickAndRead()).toEqual({ ok: false, error: 'cancelled' });
  });

  it('lee el archivo elegido', async () => {
    const h = make();
    h.choose('{"hola":"你好"}');
    expect(await h.port.pickAndRead()).toEqual({ ok: true, value: '{"hola":"你好"}' });
  });

  it('un archivo de más de 20 MB se rechaza', async () => {
    const h = make();
    h.choose(' '.repeat(20 * 1024 * 1024 + 1));
    expect(await h.port.pickAndRead()).toEqual({ ok: false, error: 'too_large' });
  });
});

describe('BackupPort Android: detalles propios', () => {
  it('un archivo grande se rechaza SIN leerlo (RNF-12) y la copia en caché se borra', async () => {
    const h = android();
    h.choose(' '.repeat(20 * 1024 * 1024 + 1));
    await h.port.pickAndRead();
    expect(mockFs.reads).toBe(0);
    expect(mockFs.files.has('picked')).toBe(false);
  });

  it('sin hoja de compartir disponible → write_failed', async () => {
    const h = android();
    mockFs.sharingAvailable = false;
    expect(await h.port.exportTo('r.json', '{}')).toEqual({ ok: false, error: 'write_failed' });
    mockFs.sharingAvailable = true;
  });

  it('exportar dos veces el mismo día sobrescribe el archivo de la caché', async () => {
    const h = android();
    await h.port.exportTo('r.json', '1');
    await h.port.exportTo('r.json', '2');
    expect(mockFs.files.get('cache:/r.json')).toBe('2');
  });
});
