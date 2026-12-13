import { View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { borderWidths, radii } from '../tokens';

type Props = { value: number; accessibilityLabel: string };

/** Barra de progreso informativa (RF-10). `value` se limita a 0–1. */
export function ProgressBar({ value, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const clamped = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  const percent = Math.round(clamped * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent, text: `${percent} %` }}
      style={{
        height: 12,
        borderRadius: radii.pill,
        borderWidth: borderWidths.hairline,
        borderColor: colors.borderStrong,
        overflow: 'hidden',
      }}
    >
      <View testID="progress-fill" style={{ width: `${percent}%`, height: '100%', backgroundColor: colors.primary }} />
    </View>
  );
}
