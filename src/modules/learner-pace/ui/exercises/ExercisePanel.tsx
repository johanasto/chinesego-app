// Muestra una actividad de la sesión y devuelve la calificación (contracts/pantallas.md).
// - Opción múltiple: acierto → "bien", fallo → "otra vez"; se ve la respuesta antes de seguir.
// - Autoevaluación: primero se revela la respuesta y luego los 4 botones.
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, spacing } from '../../../design-system';
import type { Rating } from '../../../review';
import type { AudioPlayerPort, RecorderPort } from '../../../speech';
import type { SessionExercise } from '../../application/studyService';
import { Choices, ItemHanzi, ItemNotices, ListenButton } from './parts';
import { RatingButtons } from './RatingButtons';
import { SayIt } from './SayIt';

type Props = {
  exercise: SessionExercise;
  audio: AudioPlayerPort;
  /** Para grabarse en "significado → decirlo" (US5). */
  recorder: RecorderPort;
  onAnswer: (rating: Rating) => void;
  busy?: boolean;
  /** Abre la ficha del ítem (solo cuando ya se ve la respuesta). */
  onOpenItem?: (itemId: string) => void;
  /** Sonido y vibración del momento (US7): acierto o error, en cuanto se ve el resultado. */
  onFeedback?: (kind: 'correct' | 'wrong') => void;
};

const INSTRUCTIONS: Record<SessionExercise['type'], string> = {
  audio_to_meaning: 'Escucha y elige qué significa',
  meaning_to_speech: 'Dilo en voz alta en mandarín',
  hanzi_to_reading: '¿Cómo se lee y qué significa?',
  complete_chunk: 'Completa la frase',
};

export function ExercisePanel({ exercise, audio, recorder, onAnswer, busy, onOpenItem, onFeedback }: Props) {
  const [chosen, setChosenState] = useState<string | null>(null);
  const setChosen = (id: string) => {
    setChosenState(id);
    onFeedback?.('correctId' in exercise && id === exercise.correctId ? 'correct' : 'wrong');
  };
  const rate = (rating: Rating) => {
    onFeedback?.(rating === 'again' ? 'wrong' : 'correct');
    onAnswer(rating);
  };
  const [revealed, setRevealed] = useState(false);
  const { item, showPinyin, audioRate, voice } = exercise;

  const openItem = onOpenItem ? (
    <Button label="Ver ficha completa" variant="secondary" onPress={() => onOpenItem(item.id)} />
  ) : null;
  const correct = 'correctId' in exercise && chosen === exercise.correctId;
  const choiceFeedback =
    chosen === null ? null : (
      <View style={{ gap: spacing.sm }}>
        <AppText accessibilityRole="alert" weight="bold">
          {correct ? '¡Bien! Es correcto.' : 'No era esa. Lo verás de nuevo pronto.'}
        </AppText>
        <ItemHanzi item={item} showPinyin />
        <AppText>{item.es}</AppText>
        {openItem}
        <Button label="Continuar" disabled={busy} onPress={() => onAnswer(correct ? 'good' : 'again')} />
      </View>
    );

  const reveal = (
    <View style={{ gap: spacing.md }}>
      <ItemHanzi item={item} showPinyin hero />
      <AppText variant="bodyLarge">{item.es}</AppText>
      {item.usage ? <AppText color="textSecondary">{item.usage}</AppText> : null}
      <ListenButton item={item} audio={audio} rate={audioRate} voice={voice} autoLabel="Escuchar el modelo" />
      {openItem}
      <AppText color="textSecondary">¿Qué tal te fue?</AppText>
      <RatingButtons onRate={rate} disabled={busy} />
    </View>
  );

  return (
    <Card>
      <View style={{ gap: spacing.lg }}>
        <AppText variant="title" accessibilityRole="header">
          {INSTRUCTIONS[exercise.type]}
        </AppText>
        <ItemNotices item={item} />

        {exercise.type === 'audio_to_meaning' ? (
          <View style={{ gap: spacing.md }}>
            <ListenButton item={item} audio={audio} rate={audioRate} voice={voice} />
            {!item.audio || showPinyin ? <ItemHanzi item={item} showPinyin={showPinyin} hero /> : null}
            {chosen === null ? <Choices options={exercise.options} correctId={exercise.correctId} chosen={chosen} onChoose={setChosen} /> : null}
            {choiceFeedback}
          </View>
        ) : null}

        {exercise.type === 'complete_chunk' ? (
          <View style={{ gap: spacing.md }}>
            <AppText variant="title" lang="zh-CN" accessibilityLabel={`${exercise.before} hueco ${exercise.after}`}>
              {exercise.before}＿＿{exercise.after}
            </AppText>
            <AppText color="textSecondary">{exercise.translation}</AppText>
            {chosen === null ? <Choices options={exercise.options} correctId={exercise.correctId} chosen={chosen} onChoose={setChosen} hanzi /> : null}
            {choiceFeedback}
          </View>
        ) : null}

        {exercise.type === 'meaning_to_speech' ? (
          <SayIt
            meaning={item.es}
            recorder={recorder}
            audio={audio}
            keepRecordings={exercise.keepRecordings}
            revealed={revealed}
            onReveal={() => setRevealed(true)}
            reveal={reveal}
          />
        ) : null}

        {exercise.type === 'hanzi_to_reading' ? (
          <View style={{ gap: spacing.md }}>
            {revealed ? reveal : (
              <>
                <ItemHanzi item={item} showPinyin={false} hero />
                <Button label="Mostrar lectura" onPress={() => setRevealed(true)} />
              </>
            )}
          </View>
        ) : null}
      </View>
    </Card>
  );
}
