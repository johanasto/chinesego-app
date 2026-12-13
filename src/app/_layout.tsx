import { Stack } from 'expo-router';

import { ServicesProvider } from '../app-shell/Providers';
import { ThemeProvider, useTheme } from '../modules/design-system';

// Navegación raíz: tema (RF-16) y servicios (raíz de composición, ADR 0006).
export default function RootLayout() {
  return (
    <ThemeProvider>
      <ServicesProvider>
        <ThemedStack />
      </ServicesProvider>
    </ThemeProvider>
  );
}

function ThemedStack() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
