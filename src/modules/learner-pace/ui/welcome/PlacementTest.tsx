// Prueba de nivel (RF-01): hanzi → significado, con "No lo sé" para no adivinar.
// Sin corrección en cada pregunta: es una medición rápida, no una lección.
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, ProgressBar, spacing } from '../../../design-system';
import type { ItemId } from '../../../../shared';
import type { PlacementQuestion } from '../../application/onboardingService';
import type { PlacementAnswer } from '../../domain/onboarding';

type Props = {
  questions: readonly PlacementQuestion[];
  onDone: (answers: PlacementAnswer<ItemId>[]) => void;
};

export function PlacementTest({ questions, onDone }: Props) {
  const [answers, setAnswers] = useState<PlacementAnswer<ItemId>[]>([]);
  const index = answers.length;
  const question = questions[index];
  if (!question) return null;

  const answer = (correct: boolean) => {
    const next = [...answers, { itemId: question.itemId, correct }];
    if (next.length === questions.length) onDone(next);
    else setAnswers(next);
  };

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ gap: spacing.xs }}>
        <ProgressBar value={index / questions.length} accessibilityLabel="Avance de la prueba" />
        <AppText color="textSecondary" variant="caption">
          {index + 1} de {questions.length}
        </AppText>
      </View>
      <Card>
        <View style={{ gap: spacing.md }}>
          <AppText variant="title">¿Qué significa?</AppText>
          <AppText variant="display" lang="zh-CN" accessibilityLabel={question.hanzi} style={{ fontSize: 56, lineHeight: 72 }}>
            {question.hanzi}
          </AppText>
          <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
            {question.options.map((option) => (
              <Button key={option.id} label={option.label} variant="secondary" onPress={() => answer(option.id === question.correctId)} />
            ))}
          </View>
          <Button label="No lo sé" variant="secondary" onPress={() => answer(false)} />
        </View>
      </Card>
    </View>
  );
}
