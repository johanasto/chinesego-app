// Texto con tokens. Respeta el tamaño de letra del sistema hasta el 200 % (RNF-13).
import { Text, type TextProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { fontSizes, lineHeights, type ColorTokens } from '../tokens';

export type TextVariant = 'caption' | 'body' | 'bodyLarge' | 'title' | 'display';

type Props = TextProps & {
  variant?: TextVariant;
  color?: keyof ColorTokens;
  weight?: 'regular' | 'bold';
};

export const MAX_FONT_SCALE = 2;

export function AppText({ variant = 'body', color = 'text', weight = 'regular', style, ...rest }: Props) {
  const { colors } = useTheme();
  const size = fontSizes[variant];
  return (
    <Text
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      accessibilityRole={variant === 'title' || variant === 'display' ? 'header' : undefined}
      style={[
        { color: colors[color], fontSize: size, lineHeight: Math.round(size * lineHeights.normal) },
        weight === 'bold' && { fontWeight: '700' },
        style,
      ]}
      {...rest}
    />
  );
}
