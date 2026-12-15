import { fireEvent, render, screen } from '@testing-library/react-native';

import { ThemeProvider } from '../../design-system';
import { asItemId } from '../../../shared';
import type { AudioRef, Item } from '../domain/item';
import { ItemCard } from './ItemCard';

const item = (over: Partial<Item> = {}): Item => ({
  id: asItemId('c001'),
  kind: 'chunk',
  hanzi: '没事儿',
  pinyin: 'méi shìr',
  pinyinSpoken: 'méi shìr',
  es: 'Tranqui, no pasa nada',
  literal: 'no hay asunto',
  usage: 'Responder a una disculpa. En el sur: 没事.',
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
  examples: [
    {
      hanzi: '没事儿，别担心。',
      pinyin: 'méi shìr, bié dānxīn.',
      pinyinSpoken: 'méi shìr, bié dānxīn.',
      es: 'No pasa nada, no te preocupes.',
      source: 'autor',
      license: 'CC BY-SA 4.0',
      audio: { file: 'audio/c001-e1.opus', durationsMs: { 'kokoro-zf001': 1500 }, synthetic: true },
    },
  ],
  unitId: null,
  ...over,
});

type Play = (ref: AudioRef) => Promise<'ok' | 'missing' | 'failed'>;

const play = (result: 'ok' | 'missing' | 'failed' = 'ok') => jest.fn<ReturnType<Play>, Parameters<Play>>(async () => result);

const show = async (it: Item, showPinyin = true, onPlay = play()) => {
  await render(
    <ThemeProvider preference="oscuro" reduceMotion={false}>
      <ItemCard item={it} showPinyin={showPinyin} onPlay={onPlay} />
    </ThemeProvider>,
  );
  return onPlay;
};

describe('ItemCard (ficha, US2)', () => {
  it('muestra todo lo que pide RF-03', async () => {
    await show(item({ pinyinSpoken: 'méi shìr', pinyin: 'méi shì r' }));
    expect(screen.getByLabelText('没事儿, se dice méi shìr')).toBeTruthy();
    expect(screen.getByText('Diccionario: méi shì r')).toBeTruthy();
    expect(screen.getByText(/con los cambios de tono del habla/)).toBeTruthy();
    expect(screen.getByText('Tranqui, no pasa nada')).toBeTruthy();
    expect(screen.getByText('Literal: no hay asunto')).toBeTruthy();
    expect(screen.getByText('Responder a una disculpa. En el sur: 没事.')).toBeTruthy();
    expect(screen.getByText('De libro: 没关系')).toBeTruthy();
    expect(screen.getByText('没事儿，别担心。')).toBeTruthy();
    expect(screen.getByText(/Fuente: autor · Licencia: CC BY-SA 4.0/)).toBeTruthy();
  });

  it('etiquetas con texto y nombre para el lector de pantalla (no solo color)', async () => {
    await show(item());
    for (const label of ['Registro: Coloquial', 'Región: Norte', 'Vigencia: De siempre', 'Nivel: HSK 1']) {
      expect(screen.getByLabelText(label)).toBeTruthy();
    }
  });

  it.each([
    ['revisado-ia', 'Revisado por IA, pendiente de nativo'],
    ['borrador-ia', 'Borrador de IA, sin revisar'],
    ['revisado-humano', 'Revisado por una persona, pendiente de nativo'],
  ] as const)('estado %s: aviso visible y anunciado (RF-03.2)', async (status, label) => {
    await show(item({ reviewStatus: status }));
    expect(screen.getByText(`⚠ ${label}`)).toBeTruthy();
    expect(screen.getByLabelText(new RegExp(`^Aviso: ${label}`))).toBeTruthy();
  });

  it('verificado por nativo: sin aviso', async () => {
    await show(item({ reviewStatus: 'verificado-nativo' }));
    expect(screen.queryByText(/⚠/)).toBeNull();
  });

  it('pinyin oculto (modo nunca / desvanecido) se puede mostrar a petición', async () => {
    await show(item(), false);
    expect(screen.getByLabelText('没事儿')).toBeTruthy();
    expect(screen.queryByText(/Diccionario/)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar pinyin' }));
    expect(screen.getByText(/Diccionario/)).toBeTruthy();
  });

  it('reproduce el audio del ítem y el del ejemplo', async () => {
    const onPlay = await show(item());
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar el ejemplo' }));
    expect(onPlay.mock.calls.map(([ref]) => ref.file)).toEqual(['audio/c001.opus', 'audio/c001-e1.opus']);
  });

  it('si el audio falla lo dice con texto', async () => {
    await show(item(), true, play('missing'));
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar' }));
    expect(screen.getByText('Este audio no está en el teléfono.')).toBeTruthy();
  });

  it('sin audio ni ejemplo (contenido de prueba) lo avisa sin romper', async () => {
    await show(item({ audio: null, examples: [], bookEquivalent: null }));
    expect(screen.getByText(/Audio pendiente/)).toBeTruthy();
    expect(screen.getByText('Ejemplo pendiente en este contenido de prueba.')).toBeTruthy();
    expect(screen.queryByText(/De libro/)).toBeNull();
  });
});
