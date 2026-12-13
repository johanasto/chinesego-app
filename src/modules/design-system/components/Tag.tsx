// Etiqueta (registro, región, vigencia, estado). La información va en el texto,
// nunca solo en el color (RNF-10).
import { View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { borderWidths, radii, spacing } from '../tokens';
import { AppText } from './AppText';

type Props = { label: string; tone?: 'neutral' | 'farol' | 'seal'; accessibilityLabel?: string };

export function Tag({ label, tone = 'neutral', accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const color = tone === 'farol' ? 'farolText' : tone === 'seal' ? 'seal' : 'textSecondary';
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={{
        alignSelf: 'flex-start',
        borderWidth: borderWidths.hairline,
        borderColor: colors.borderStrong,
        borderRadius: radii.pill,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs / 2,
      }}
    >
      <AppText variant="caption" color={color}>
        {label}
      </AppText>
    </View>
  );
}
