// Interruptor accesible (switch): toda la fila es tocable (≥ 48 dp) y el estado se dice
// con texto ("Sí"/"No"), no solo con la posición o el color.
import { Pressable, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { borderWidths, minTouchTarget, radii, spacing } from '../tokens';
import { AppText } from './AppText';

type Props = {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
};

const TRACK_W = 48;
const TRACK_H = 28;
const THUMB = 18; // cabe en el carril (28 − 2 × borde 2 = 24) con 3 de margen

export function Toggle({ label, hint, value, onChange, disabled }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      aria-checked={value}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={({ pressed }) => ({
        minHeight: minTouchTarget,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xs,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText weight="bold">{label}</AppText>
        {hint ? (
          <AppText color="textSecondary" variant="caption">
            {hint}
          </AppText>
        ) : null}
      </View>
      <AppText weight="bold" color={value ? 'primary' : 'textSecondary'}>
        {value ? 'Sí' : 'No'}
      </AppText>
      <View
        style={{
          width: TRACK_W,
          height: TRACK_H,
          borderRadius: radii.pill,
          borderWidth: borderWidths.strong,
          borderColor: value ? colors.primary : colors.borderStrong,
          backgroundColor: value ? colors.primary : colors.surfaceRaised,
          justifyContent: 'center',
          paddingHorizontal: 3,
          alignItems: value ? 'flex-end' : 'flex-start',
        }}
      >
        <View
          style={{
            width: THUMB,
            height: THUMB,
            borderRadius: radii.pill,
            backgroundColor: value ? colors.onPrimary : colors.borderStrong,
          }}
        />
      </View>
    </Pressable>
  );
}
