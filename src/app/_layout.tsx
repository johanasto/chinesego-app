import { Stack } from 'expo-router';

// Navegación raíz. Los proveedores (tema, casos de uso) llegan en la Fase 2 (T013, T017).
export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
