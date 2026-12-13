import type { ThemeName } from '../tokens';

export type ThemePreference = 'claro' | 'oscuro' | 'auto';

/** RF-16: "auto" sigue al sistema; si el sistema no informa, se usa claro. */
export const resolveTheme = (preference: ThemePreference, system: 'light' | 'dark' | null | undefined): ThemeName => {
  if (preference !== 'auto') return preference;
  return system === 'dark' ? 'oscuro' : 'claro';
};
