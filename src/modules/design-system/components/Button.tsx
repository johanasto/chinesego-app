// Botón accesible: objetivo ≥ 48 dp, etiqueta obligatoria, estado deshabilitado anunciado.
import { Pressable, type PressableProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { borderWidths, minTouchTarget, radii, spacing } from '../tokens';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** Lo que lee el lector de pantalla si difiere de `label`. */
  accessibilityLabel?: string;
  variant?: 'primary' | 'secondary';
};

export function Button({ label, accessibilityLabel, variant = 'primary', disabled, ...rest }: Props) {
  const { colors } = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={spacing.xs}
      style={({ pressed }) => ({
        minHeight: minTouchTarget,
        minWidth: minTouchTarget,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: radii.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: primary ? colors.primary : colors.surfaceRaised,
        borderWidth: primary ? 0 : borderWidths.strong,
        borderColor: colors.borderStrong,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      })}
      {...rest}
    >
      <AppText variant="bodyLarge" weight="bold" color={primary ? 'onPrimary' : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}
