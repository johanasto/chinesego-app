import { resolveTheme } from './resolveTheme';

// Tabla de decisión: preferencia × tema del sistema.
describe('resolveTheme', () => {
  it.each([
    ['claro', 'dark', 'claro'],
    ['claro', 'light', 'claro'],
    ['oscuro', 'light', 'oscuro'],
    ['oscuro', null, 'oscuro'],
    ['auto', 'dark', 'oscuro'],
    ['auto', 'light', 'claro'],
    ['auto', null, 'claro'],
    ['auto', undefined, 'claro'],
  ] as const)('preferencia %s con sistema %s → %s', (preference, system, expected) => {
    expect(resolveTheme(preference, system)).toBe(expected);
  });
});
