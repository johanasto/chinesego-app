import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import type { Item } from '../../../curriculum';
import { ThemeProvider } from '../../../design-system';
import { createFakeAudioPlayer } from '../../../speech/adapters/fakeAudioPlayer';
import { asItemId } from '../../../../shared';
import type { SessionExercise } from '../../application/studyService';
import { ExercisePanel } from './ExercisePanel';

const item = (over: Partial<Item> = {}): Item => ({
  id: asItemId('c001'),
  kind: 'chunk',
  hanzi: '没事儿',
  pinyin: 'méi shìr',
  pinyinSpoken: 'méi shìr',
  es: 'Tranqui, no pasa nada',
  literal: 'no hay asunto',
  usage: 'Responder a una disculpa.',
  bookEquivalent: '没关系',
  level: 1,
  levelException: null,
  register: 'coloquial',
  region: 'norte',
  currency: 'estable',
  function: 'reaccion',
  reviewStatus: 'revisado-ia',
  reviewedAt: null,
  source: 'autor',
  license: 'CC BY-SA 4.0',
  audio: { file: 'audio/c001.opus', durationMs: 900, voice: 'melo-zh', synthetic: true },
  examples: [],
  unitId: null,
  ...over,
});

const options = [
  { id: 'c001', label: 'Tranqui, no pasa nada' },
  { id: 'c002', label: 'Va / dale' },
  { id: 'c003', label: 'Sí, sí, exacto' },
  { id: 'c004', label: 'Ni idea' },
];

const inTheme = (ui: ReactElement) =>
  render(
    <ThemeProvider preference="claro" reduceMotion={false}>
      {ui}
    </ThemeProvider>,
  );

const base = { showPinyin: true, audioRate: 1 };

describe('ExercisePanel', () => {
  it('audio → significado: acertar muestra "correcto" y califica "bien"', async () => {
    const onAnswer = jest.fn();
    const audio = createFakeAudioPlayer();
    const exercise: SessionExercise = { ...base, type: 'audio_to_meaning', item: item(), options, correctId: 'c001' };
    await inTheme(<ExercisePanel exercise={exercise} audio={audio.player} onAnswer={onAnswer} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar' }));
    expect(audio.played).toEqual([{ file: 'audio/c001.opus', rate: 1 }]);
    await fireEvent.press(screen.getByRole('button', { name: 'Tranqui, no pasa nada' }));
    expect(screen.getByText('¡Bien! Es correcto.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(onAnswer).toHaveBeenCalledWith('good');
  });

  it('audio → significado: fallar califica "otra vez" y enseña la respuesta', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'audio_to_meaning', item: item(), options, correctId: 'c001' };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} onAnswer={onAnswer} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Va / dale' }));
    expect(screen.getByText('No era esa. Lo verás de nuevo pronto.')).toBeTruthy();
    expect(screen.getByText('Tranqui, no pasa nada')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(onAnswer).toHaveBeenCalledWith('again');
  });

  it('sin audio (paquete de desarrollo) lo avisa con texto y muestra el hanzi', async () => {
    const exercise: SessionExercise = { ...base, type: 'audio_to_meaning', item: item({ audio: null }), options, correctId: 'c001' };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} onAnswer={jest.fn()} />);
    expect(screen.getByText(/Audio pendiente/)).toBeTruthy();
    expect(screen.getByLabelText('没事儿, méi shìr')).toBeTruthy();
  });

  it('muestra el registro y el aviso de estado de revisión (RF-03.2)', async () => {
    const exercise: SessionExercise = { ...base, type: 'hanzi_to_reading', item: item() };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} onAnswer={jest.fn()} />);
    expect(screen.getByText('Coloquial')).toBeTruthy();
    expect(screen.getByText('Revisado por IA, pendiente de nativo')).toBeTruthy();
  });

  it('hanzi → lectura: oculta el pinyin, revela y se autoevalúa con 4 botones de texto', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'hanzi_to_reading', item: item() };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} onAnswer={onAnswer} />);
    expect(screen.getByLabelText('没事儿')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Bien' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar lectura' }));
    for (const label of ['Otra vez', 'Difícil', 'Bien', 'Fácil']) expect(screen.getByRole('button', { name: label })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Difícil' }));
    expect(onAnswer).toHaveBeenCalledWith('hard');
  });

  it('significado → decirlo: muestra el español, luego el modelo', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'meaning_to_speech', item: item() };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} onAnswer={onAnswer} />);
    expect(screen.getByText('Dilo en voz alta en mandarín')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ya lo dije: ver respuesta' }));
    expect(screen.getByRole('button', { name: 'Escuchar el modelo' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Fácil' }));
    expect(onAnswer).toHaveBeenCalledWith('easy');
  });

  it('completar el chunk: frase con hueco y opciones en hanzi', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = {
      ...base,
      type: 'complete_chunk',
      item: item(),
      before: '',
      after: '，别担心。',
      translation: 'No pasa nada, no te preocupes.',
      options: [
        { id: 'c001', label: '没事儿' },
        { id: 'c002', label: '行' },
        { id: 'c003', label: '对对对' },
        { id: 'c004', label: '不知道' },
      ],
      correctId: 'c001',
    };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} onAnswer={onAnswer} />);
    expect(screen.getByText('＿＿，别担心。')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '没事儿' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(onAnswer).toHaveBeenCalledWith('good');
  });

  it('con "ocupado" no se puede responder dos veces', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'hanzi_to_reading', item: item() };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} onAnswer={onAnswer} busy />);
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar lectura' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Bien' }));
    expect(onAnswer).not.toHaveBeenCalled();
  });
});
