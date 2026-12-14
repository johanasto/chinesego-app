// Tema y "reducir movimiento" para toda la interfaz (RF-16, RF-11).
// La preferencia vive en Settings (US7); app-shell/Preferences la lee y la pasa aquí.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';

import { colors, type ColorTokens, type ThemeName } from '../tokens';
import { resolveTheme, type ThemePreference } from './resolveTheme';

export type Theme = {
  readonly name: ThemeName;
  readonly colors: ColorTokens;
  readonly reduceMotion: boolean;
};

const ThemeContext = createContext<Theme | null>(null);

type Props = {
  children: ReactNode;
  preference?: ThemePreference;
  /** Si es undefined, sigue al ajuste del sistema. */
  reduceMotion?: boolean;
};

export function ThemeProvider({ children, preference = 'auto', reduceMotion }: Props) {
  const system = useColorScheme();
  const systemReduceMotion = useSystemReduceMotion();
  const name = resolveTheme(preference, system);
  const effectiveReduceMotion = reduceMotion ?? systemReduceMotion;

  const theme = useMemo<Theme>(
    () => ({ name, colors: colors[name], reduceMotion: effectiveReduceMotion }),
    [name, effectiveReduceMotion],
  );
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): Theme => {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme debe usarse dentro de <ThemeProvider>');
  return theme;
};

function useSystemReduceMotion(): boolean {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => active && setEnabled(value), () => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setEnabled);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return enabled;
}
