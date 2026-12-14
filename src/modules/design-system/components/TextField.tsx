// Campo de texto accesible: etiqueta visible y leída, ≥ 48 dp, error con texto (no solo color).
import { TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { borderWidths, fontSizes, minTouchTarget, radii, spacing } from '../tokens';
import { AppText, MAX_FONT_SCALE } from './AppText';

type Props = Omit<TextInputProps, 'style' | 'accessibilityLabel'> & {
  label: string;
  hint?: string;
  error?: string | null;
};

export function TextField({ label, hint, error, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText weight="bold">{label}</AppText>
      {hint ? (
        <AppText color="textSecondary" variant="caption">
          {hint}
        </AppText>
      ) : null}
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        aria-invalid={!!error}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        placeholderTextColor={colors.textSecondary}
        style={{
          minHeight: minTouchTarget,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: radii.md,
          borderWidth: error ? borderWidths.strong : borderWidths.hairline,
          borderColor: colors.borderStrong,
          backgroundColor: colors.surfaceRaised,
          color: colors.text,
          fontSize: fontSizes.bodyLarge,
        }}
        {...rest}
      />
      {error ? (
        <AppText accessibilityRole="alert" weight="bold">
          ⚠ {error}
        </AppText>
      ) : null}
    </View>
  );
}
