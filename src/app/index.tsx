import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Card, HanziWithPinyin, spacing, Tag } from '../modules/design-system';

// Pantalla "Hoy" provisional: muestra el design-system. La real llega con la US1 (T035).
export default function TodayScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg }}>
      <AppText variant="display">Mandarín de Calle</AppText>
      <Card>
        <HanziWithPinyin
          size="hero"
          showPinyin
          syllables={[
            { hanzi: '你', pinyin: 'ní', tone: 2 },
            { hanzi: '好', pinyin: 'hǎo', tone: 3 },
          ]}
          accessibilityLabel="你好, pinyin hablado: ní hǎo"
        />
        <AppText color="textSecondary">Hola (pinyin hablado, con cambio de tono 3-3)</AppText>
        <Tag label="estándar · general" />
      </Card>
      <Button label="Prueba técnica (T003)" variant="secondary" onPress={() => router.push('/spike')} />
    </View>
  );
}
