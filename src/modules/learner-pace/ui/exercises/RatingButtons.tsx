// Los 4 botones de autoevaluación: siempre con texto, nunca solo color (RNF-10).
import { View } from 'react-native';

import { Button, spacing } from '../../../design-system';
import type { Rating } from '../../../review';

export const RATING_LABELS: Record<Rating, string> = {
  again: 'Otra vez',
  hard: 'Difícil',
  good: 'Bien',
  easy: 'Fácil',
};

const ORDER: readonly Rating[] = ['again', 'hard', 'good', 'easy'];

type Props = { onRate: (rating: Rating) => void; disabled?: boolean };

export function RatingButtons({ onRate, disabled }: Props) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="¿Qué tal te fue?" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
      {ORDER.map((rating) => (
        <View key={rating} style={{ flexGrow: 1, flexBasis: '45%' }}>
          <Button label={RATING_LABELS[rating]} variant={rating === 'good' ? 'primary' : 'secondary'} disabled={disabled} onPress={() => onRate(rating)} />
        </View>
      ))}
    </View>
  );
}
