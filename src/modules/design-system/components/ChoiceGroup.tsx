// Grupo de opciones excluyentes (radio): cada opción ≥ 48 dp, la elegida se marca con
// borde, relleno y "✓" (no solo color), y el lector anuncia "elegido".
import { Pressable, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { borderWidths, minTouchTarget, radii, spacing } from '../tokens';
import { AppText } from './AppText';

export type Choice<T> = { readonly value: T; readonly label: string; readonly accessibilityLabel?: string };

type Props<T> = {
  label: string;
  hint?: string;
  options: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  testID?: string;
};

export function ChoiceGroup<T extends string | number | boolean | null>({ label, hint, options, value, onChange, disabled, testID }: Props<T>) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: spacing.xs }} testID={testID}>
      <AppText weight="bold">{label}</AppText>
      {hint ? (
        <AppText color="textSecondary" variant="caption">
          {hint}
        </AppText>
      ) : null}
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map((option) => {
          const selected = option.value === value;
          const spoken = option.accessibilityLabel ?? option.label;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled: !!disabled }}
              aria-checked={selected}
              accessibilityLabel={`${spoken}${selected ? ', elegido' : ''}`}
              disabled={disabled}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => ({
                minHeight: minTouchTarget,
                minWidth: minTouchTarget,
                paddingHorizontal: spacing.lg,
                justifyContent: 'center',
                borderRadius: radii.md,
                borderWidth: selected ? borderWidths.strong : borderWidths.hairline,
                borderColor: selected ? colors.primary : colors.borderStrong,
                backgroundColor: selected ? colors.primary : colors.surfaceRaised,
                opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
              })}
            >
              <AppText weight={selected ? 'bold' : 'regular'} color={selected ? 'onPrimary' : 'text'}>
                {selected ? `✓ ${option.label}` : option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
