import { Link } from 'expo-router';
import { Text, View } from 'react-native';

// Pantalla "Hoy" provisional. La real llega con la US1 (T035).
export default function TodayScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Text accessibilityRole="header" style={{ fontSize: 28 }}>
        Mandarín de Calle
      </Text>
      <Link href="/spike" accessibilityLabel="Abrir la prueba técnica">
        Prueba técnica (T003)
      </Link>
    </View>
  );
}
