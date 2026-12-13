// Hanzi con su pinyin encima, sílaba por sílaba. El tono se ve con el color exclusivo
// del tono Y con la marca diacrítica del pinyin (nunca solo con color, RNF-10).
import { View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { fontSizes, spacing, toneColor, type Tone } from '../tokens';
import { AppText } from './AppText';

export type Syllable = { readonly hanzi: string; readonly pinyin: string; readonly tone: Tone };

type Props = {
  syllables: readonly Syllable[];
  showPinyin: boolean;
  size?: 'normal' | 'hero';
  /** Texto para el lector de pantalla, p. ej. "你好, nǐ hǎo". */
  accessibilityLabel?: string;
};

export function HanziWithPinyin({ syllables, showPinyin, size = 'normal', accessibilityLabel }: Props) {
  const theme = useTheme();
  const hanziSize = size === 'hero' ? fontSizes.hanziHero : fontSizes.hanzi;
  const label =
    accessibilityLabel ??
    `${syllables.map((s) => s.hanzi).join('')}${showPinyin ? `, ${syllables.map((s) => s.pinyin).join(' ')}` : ''}`;
  return (
    <View accessible accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
      {syllables.map((syllable, index) => (
        <View key={`${index}-${syllable.hanzi}`} style={{ alignItems: 'center' }}>
          {showPinyin && (
            <AppText variant="body" style={{ color: toneColor(theme.colors, syllable.tone) }}>
              {syllable.pinyin}
            </AppText>
          )}
          <AppText style={{ fontSize: hanziSize, lineHeight: Math.round(hanziSize * 1.2) }}>{syllable.hanzi}</AppText>
        </View>
      ))}
    </View>
  );
}
