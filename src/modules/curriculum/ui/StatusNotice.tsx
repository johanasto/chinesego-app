// Aviso visible del estado de revisión (RF-03.2). No aparece si está verificado por nativo.
import { View } from 'react-native';

import { AppText, borderWidths, radii, spacing, useTheme } from '../../design-system';
import { needsStatusNotice, type Item } from '../domain/item';
import { STATUS_EXPLANATIONS, STATUS_LABELS } from './labels';

export function StatusNotice({ item }: { item: Item }) {
  const { colors } = useTheme();
  if (!needsStatusNotice(item) || item.reviewStatus === 'verificado-nativo') return null;
  return (
    <View
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`Aviso: ${STATUS_LABELS[item.reviewStatus]}. ${STATUS_EXPLANATIONS[item.reviewStatus]}`}
      style={{
        borderWidth: borderWidths.strong,
        borderColor: colors.borderStrong,
        borderRadius: radii.md,
        padding: spacing.md,
        gap: spacing.xs,
      }}
    >
      <AppText weight="bold">⚠ {STATUS_LABELS[item.reviewStatus]}</AppText>
      <AppText color="textSecondary">{STATUS_EXPLANATIONS[item.reviewStatus]}</AppText>
    </View>
  );
}
