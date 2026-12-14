import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { AppState, View } from 'react-native';

import { PreferencesProvider } from '../app-shell/Preferences';
import { ServicesProvider, useServices } from '../app-shell/Providers';
import { useTheme } from '../modules/design-system';
import { UpdateBanner } from '../modules/updates';

// Navegación raíz: servicios (raíz de composición, ADR 0006) y, dentro, los ajustes del
// estudiante, que aplican el tema y "reducir movimiento" al instante (RF-16, RF-11).
export default function RootLayout() {
  return (
    <ServicesProvider>
      <PreferencesProvider>
        <ThemedStack />
      </PreferencesProvider>
    </ServicesProvider>
  );
}

function ThemedStack() {
  const { colors } = useTheme();
  const { updates } = useServices();

  // RF-17a: busca una versión nueva al abrir y al volver a la app (sin red, no hace nada).
  useEffect(() => {
    void updates.check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void updates.check();
    });
    return () => subscription.remove();
  }, [updates]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <UpdateBanner updates={updates} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </View>
  );
}
