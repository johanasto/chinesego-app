import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import type { Item } from '../../../curriculum';
import { ThemeProvider } from '../../../design-system';
import { createFakeAudioPlayer } from '../../../speech/adapters/fakeAudioPlayer';
import { createFakeRecorder } from '../../../speech/adapters/fakeRecorder';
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
  audio: { file: 'audio/c001.opus', durationsMs: { 'kokoro-zf001': 900 }, synthetic: true },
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

const base = { showPinyin: true, audioRate: 1, voice: null, keepRecordings: false };

describe('ExercisePanel', () => {
  it('audio → significado: acertar muestra "correcto" y califica "bien"', async () => {
    const onAnswer = jest.fn();
    const audio = createFakeAudioPlayer();
    const exercise: SessionExercise = { ...base, type: 'audio_to_meaning', item: item(), options, correctId: 'c001' };
    await inTheme(<ExercisePanel exercise={exercise} audio={audio.player} recorder={createFakeRecorder().recorder} onAnswer={onAnswer} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar' }));
    expect(audio.played).toEqual([{ file: 'audio/c001.opus', rate: 1, voice: 'kokoro-zf001' }]);
    await fireEvent.press(screen.getByRole('button', { name: 'Tranqui, no pasa nada' }));
    expect(screen.getByText('¡Bien! Es correcto.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(onAnswer).toHaveBeenCalledWith('good');
  });

  it('el audio suena con la voz elegida en Ajustes (RF-11.2)', async () => {
    const audio = createFakeAudioPlayer();
    const twoVoices = item({ audio: { file: 'audio/c001.opus', durationsMs: { 'kokoro-zf001': 900, 'melo-zh': 800 }, synthetic: true } });
    const exercise: SessionExercise = { ...base, voice: 'melo-zh', type: 'audio_to_meaning', item: twoVoices, options, correctId: 'c001' };
    await inTheme(<ExercisePanel exercise={exercise} audio={audio.player} recorder={createFakeRecorder().recorder} onAnswer={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar' }));
    expect(audio.played).toEqual([{ file: 'audio/c001.opus', rate: 1, voice: 'melo-zh' }]);
  });

  it('audio → significado: fallar califica "otra vez" y enseña la respuesta', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'audio_to_meaning', item: item(), options, correctId: 'c001' };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={onAnswer} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Va / dale' }));
    expect(screen.getByText('No era esa. Lo verás de nuevo pronto.')).toBeTruthy();
    expect(screen.getByText('Tranqui, no pasa nada')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(onAnswer).toHaveBeenCalledWith('again');
  });

  it('sin audio (paquete de desarrollo) lo avisa con texto y muestra el hanzi', async () => {
    const exercise: SessionExercise = { ...base, type: 'audio_to_meaning', item: item({ audio: null }), options, correctId: 'c001' };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={jest.fn()} />);
    expect(screen.getByText(/Audio pendiente/)).toBeTruthy();
    expect(screen.getByLabelText('没事儿, méi shìr')).toBeTruthy();
  });

  it('muestra el registro y el aviso de estado de revisión (RF-03.2)', async () => {
    const exercise: SessionExercise = { ...base, type: 'hanzi_to_reading', item: item() };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={jest.fn()} />);
    expect(screen.getByText('Coloquial')).toBeTruthy();
    expect(screen.getByText('Revisado por IA, pendiente de nativo')).toBeTruthy();
  });

  it('hanzi → lectura: oculta el pinyin, revela y se autoevalúa con 4 botones de texto', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'hanzi_to_reading', item: item() };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={onAnswer} />);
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
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={onAnswer} />);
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
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={onAnswer} />);
    expect(screen.getByText('＿＿，别担心。')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '没事儿' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(onAnswer).toHaveBeenCalledWith('good');
  });

  it('con "ocupado" no se puede responder dos veces', async () => {
    const onAnswer = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'hanzi_to_reading', item: item() };
    await inTheme(<ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={onAnswer} busy />);
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar lectura' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Bien' }));
    expect(onAnswer).not.toHaveBeenCalled();
  });

  it('avisa del acierto o el error en cuanto se ve el resultado (sonido y vibración, US7)', async () => {
    const onFeedback = jest.fn();
    const exercise: SessionExercise = { ...base, type: 'audio_to_meaning', item: item(), options, correctId: 'c001' };
    const view = await inTheme(
      <ExercisePanel exercise={exercise} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={jest.fn()} onFeedback={onFeedback} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Tranqui, no pasa nada' }));
    expect(onFeedback).toHaveBeenLastCalledWith('correct');
    await act(async () => view.unmount());
    const selfRated: SessionExercise = { ...base, type: 'hanzi_to_reading', item: item() };
    await inTheme(
      <ExercisePanel exercise={selfRated} audio={createFakeAudioPlayer().player} recorder={createFakeRecorder().recorder} onAnswer={jest.fn()} onFeedback={onFeedback} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar lectura' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Otra vez' }));
    expect(onFeedback).toHaveBeenLastCalledWith('wrong');
  });

  describe('significado → decirlo con grabación (US5)', () => {
    const sayIt = (keepRecordings = false): SessionExercise => ({ ...base, keepRecordings, type: 'meaning_to_speech', item: item() });

    it('grabarse, escuchar su voz y el modelo, y evaluarse (RF-07a)', async () => {
      const audio = createFakeAudioPlayer();
      const mic = createFakeRecorder();
      const onAnswer = jest.fn();
      await inTheme(<ExercisePanel exercise={sayIt()} audio={audio.player} recorder={mic.recorder} onAnswer={onAnswer} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Grabarme' }));
      expect(screen.getByText('Grabando… habla ahora')).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: 'Parar' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Escuchar mi voz' }));
      expect(audio.played).toEqual([{ file: 'fake://grabacion-1', rate: 1 }]);
      await fireEvent.press(screen.getByRole('button', { name: 'Ya lo dije: ver respuesta' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Escuchar el modelo' }));
      expect(audio.played.at(-1)).toEqual({ file: 'audio/c001.opus', rate: 1, voice: 'kokoro-zf001' });
      // Se puede volver a escuchar la propia voz después de ver la respuesta, para comparar.
      expect(screen.getByRole('button', { name: 'Escuchar mi voz' })).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: 'Bien' }));
      expect(onAnswer).toHaveBeenCalledWith('good');
    });

    it('grabar otra vez borra la grabación anterior', async () => {
      const mic = createFakeRecorder();
      await inTheme(<ExercisePanel exercise={sayIt()} audio={createFakeAudioPlayer().player} recorder={mic.recorder} onAnswer={jest.fn()} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Grabarme' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Parar' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Grabar otra vez' }));
      expect(mic.discarded).toEqual(['fake://grabacion-1']);
    });

    it('al terminar la actividad la grabación se borra (RF-07a.1)', async () => {
      const mic = createFakeRecorder();
      const view = await inTheme(<ExercisePanel exercise={sayIt()} audio={createFakeAudioPlayer().player} recorder={mic.recorder} onAnswer={jest.fn()} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Grabarme' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Parar' }));
      expect(mic.discarded).toEqual([]);
      await act(async () => view.unmount());
      expect(mic.discarded).toEqual(['fake://grabacion-1']);
    });

    it('con "guardar grabaciones" activado no se borra', async () => {
      const mic = createFakeRecorder();
      const view = await inTheme(<ExercisePanel exercise={sayIt(true)} audio={createFakeAudioPlayer().player} recorder={mic.recorder} onAnswer={jest.fn()} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Grabarme' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Parar' }));
      await act(async () => view.unmount());
      expect(mic.discarded).toEqual([]);
    });

    it('salir mientras graba para el micrófono y borra lo grabado', async () => {
      const mic = createFakeRecorder();
      const view = await inTheme(<ExercisePanel exercise={sayIt()} audio={createFakeAudioPlayer().player} recorder={mic.recorder} onAnswer={jest.fn()} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Grabarme' }));
      await act(async () => view.unmount());
      expect(mic.recorder.isRecording()).toBe(false);
      expect(mic.discarded).toEqual(['fake://grabacion-1']);
    });

    it('sin permiso de micrófono: "dilo en voz alta y evalúate" y la actividad sigue (RF-07a.2)', async () => {
      const onAnswer = jest.fn();
      const mic = createFakeRecorder({ permission: 'denied' });
      await inTheme(<ExercisePanel exercise={sayIt()} audio={createFakeAudioPlayer().player} recorder={mic.recorder} onAnswer={onAnswer} />);
      expect(await screen.findByText('Sin micrófono: dilo en voz alta y evalúate tú.')).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Grabarme' })).toBeNull();
      await fireEvent.press(screen.getByRole('button', { name: 'Ya lo dije: ver respuesta' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Difícil' }));
      expect(onAnswer).toHaveBeenCalledWith('hard');
    });

    it('una llamada corta la grabación: lo dice y se puede grabar otra vez', async () => {
      const mic = createFakeRecorder();
      await inTheme(<ExercisePanel exercise={sayIt()} audio={createFakeAudioPlayer().player} recorder={mic.recorder} onAnswer={jest.fn()} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Grabarme' }));
      await act(async () => mic.interrupt());
      expect(screen.getByText('Se cortó la grabación. Puedes grabar otra vez.')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Grabarme' })).toBeTruthy();
    });

    it('si el micrófono está ocupado, lo dice sin romper la actividad', async () => {
      const mic = createFakeRecorder();
      await mic.recorder.start(); // otra grabación en curso: el siguiente start da "busy"
      await inTheme(<ExercisePanel exercise={sayIt()} audio={createFakeAudioPlayer().player} recorder={mic.recorder} onAnswer={jest.fn()} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Grabarme' }));
      expect(screen.getByText('No se pudo usar el micrófono. Dilo en voz alta y evalúate.')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Ya lo dije: ver respuesta' })).toBeTruthy();
    });
  });
});
