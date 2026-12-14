// Ajustes del estudiante en memoria para toda la interfaz (US7): aplica el tema y
// "reducir movimiento" al instante (RF-16) y configura sonidos y vibración (RF-11.1).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { ThemeProvider } from '../modules/design-system';
import type { Settings, SettingsError, SettingsPatch } from '../modules/learner-pace';
import type { Result } from '../shared';
import { useServices } from './Providers';

type Preferences = {
  readonly settings: Settings;
  update(patch: SettingsPatch): Promise<Result<Settings, SettingsError>>;
  /** Vuelve a leer lo guardado (p. ej. tras cambiar el ritmo desde su propio selector). */
  reload(): Promise<void>;
};

const PreferencesContext = createContext<Preferences | null>(null);

export const usePreferences = (): Preferences => {
  const preferences = useContext(PreferencesContext);
  if (!preferences) throw new Error('usePreferences debe usarse dentro de <PreferencesProvider>');
  return preferences;
};

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { auth, settings: service, feedback } = useServices();
  const [settings, setSettings] = useState<Settings | null>(null);

  const reload = useCallback(async () => setSettings(await service.get(await auth.currentLearner())), [auth, service]);

  useEffect(() => {
    (async () => setSettings(await service.get(await auth.currentLearner())))();
  }, [auth, service]);

  useEffect(() => {
    if (settings) feedback.configure({ uiSounds: settings.uiSounds, haptics: settings.haptics });
  }, [feedback, settings]);

  const update = useCallback(
    async (patch: SettingsPatch) => {
      const result = await service.update(await auth.currentLearner(), patch);
      if (result.ok) setSettings(result.value);
      return result;
    },
    [auth, service],
  );

  const value = useMemo(() => (settings ? { settings, update, reload } : null), [settings, update, reload]);

  return (
    <ThemeProvider preference={settings?.theme ?? 'auto'} reduceMotion={settings?.reduceMotion ?? undefined}>
      {value ? (
        <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator accessibilityLabel="Cargando" />
        </View>
      )}
    </ThemeProvider>
  );
}
