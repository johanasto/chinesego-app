import { Stack } from 'expo-router';

import { PreferencesProvider } from '../app-shell/Preferences';
import { ServicesProvider } from '../app-shell/Providers';
import { useTheme } from '../modules/design-system';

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
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
