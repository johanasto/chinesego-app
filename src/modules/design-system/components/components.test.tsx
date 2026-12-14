import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { ThemeProvider } from '../theme/ThemeProvider';
import { colors, minTouchTarget } from '../tokens';
import { AppText, MAX_FONT_SCALE } from './AppText';
import { Button } from './Button';
import { ChoiceGroup } from './ChoiceGroup';
import { HanziWithPinyin } from './HanziWithPinyin';
import { ProgressBar } from './ProgressBar';
import { Seal } from './Seal';
import { Tag } from './Tag';
import { TextField } from './TextField';
import { Toggle } from './Toggle';

const inTheme = (ui: ReactElement, preference: 'claro' | 'oscuro' = 'claro', reduceMotion = false) =>
  render(
    <ThemeProvider preference={preference} reduceMotion={reduceMotion}>
      {ui}
    </ThemeProvider>,
  );

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style.flat(Infinity) : [style]).filter(Boolean));

describe('Button', () => {
  it('es un botón con etiqueta, mide al menos 48 dp y responde al toque', async () => {
    const onPress = jest.fn();
    await inTheme(<Button label="Empezar sesión" onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Empezar sesión' });
    expect(flatStyle(button.props.style)).toMatchObject({ minHeight: minTouchTarget, minWidth: minTouchTarget });
    fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('deshabilitado: lo anuncia y no responde', async () => {
    const onPress = jest.fn();
    await inTheme(<Button label="Guardar" onPress={onPress} disabled />);
    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
    fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('AppText', () => {
  it('admite letra del sistema hasta el 200 % y usa el color del tema', async () => {
    await inTheme(<AppText>Hola</AppText>, 'oscuro');
    const text = screen.getByText('Hola');
    expect(text.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
    expect(MAX_FONT_SCALE).toBe(2);
    expect(flatStyle(text.props.style).color).toBe(colors.oscuro.text);
  });

  it('los títulos se anuncian como encabezado', async () => {
    await inTheme(<AppText variant="title">Hoy</AppText>);
    expect(screen.getByRole('header', { name: 'Hoy' })).toBeTruthy();
  });
});

describe('Tag', () => {
  it('comunica con texto, no solo con color', async () => {
    await inTheme(<Tag label="coloquial" tone="farol" />);
    expect(screen.getByText('coloquial')).toBeTruthy();
    expect(screen.getByLabelText('coloquial')).toBeTruthy();
  });
});

describe('ProgressBar', () => {
  it.each([
    [-0.5, 0],
    [0, 0],
    [0.795, 80],
    [1, 100],
    [3, 100],
    [Number.NaN, 0],
  ])('valor %p → %p %%', async (value, percent) => {
    await inTheme(<ProgressBar value={value} accessibilityLabel="Unidad 1" />);
    const bar = screen.getByRole('progressbar', { name: 'Unidad 1' });
    expect(bar.props.accessibilityValue).toMatchObject({ now: percent });
  });
});

describe('HanziWithPinyin', () => {
  const nihao = [
    { hanzi: '你', pinyin: 'nǐ', tone: 3 },
    { hanzi: '好', pinyin: 'hǎo', tone: 3 },
  ] as const;

  it('muestra el pinyin con el color de su tono y una etiqueta legible', async () => {
    await inTheme(<HanziWithPinyin syllables={nihao} showPinyin />);
    expect(screen.getByLabelText('你好, nǐ hǎo')).toBeTruthy();
    expect(flatStyle(screen.getByText('nǐ').props.style).color).toBe(colors.claro.tone3);
  });

  it('oculta el pinyin cuando el modo lo pide', async () => {
    await inTheme(<HanziWithPinyin syllables={nihao} showPinyin={false} />);
    expect(screen.queryByText('nǐ')).toBeNull();
    expect(screen.getByLabelText('你好')).toBeTruthy();
  });
});

describe('TextField', () => {
  it('tiene etiqueta leída, mide al menos 48 dp y avisa del error con texto', async () => {
    const onChange = jest.fn();
    await inTheme(<TextField label="Después de…" value="" onChangeText={onChange} error="Escribe un momento del día." />, 'oscuro');
    const input = screen.getByLabelText('Después de…');
    expect(flatStyle(input.props.style)).toMatchObject({ minHeight: minTouchTarget });
    expect(input.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
    expect(screen.getByText('⚠ Escribe un momento del día.')).toBeTruthy();
    await fireEvent.changeText(input, 'almorzar');
    expect(onChange).toHaveBeenCalledWith('almorzar');
  });

  it('sin error no muestra aviso', async () => {
    await inTheme(<TextField label="Hora" value="14:00" onChangeText={jest.fn()} />);
    expect(screen.queryByText(/⚠/)).toBeNull();
  });
});

describe('Seal (RF-14, T058)', () => {
  const scaleOf = () => (flatStyle(screen.getByTestId('seal').props.style).transform as Record<string, unknown>[])[0]?.scale;

  it.each([
    ['stamped', 1, 'Sello de 胡同: estampado'],
    ['in_progress', 0.5, 'Sello de 胡同: en curso, 50 %'],
    ['upcoming', 0, 'Sello de 胡同: por venir'],
  ] as const)('%s se anuncia con texto, no solo con color', async (status, visual, label) => {
    await inTheme(<Seal place="胡同" status={status} visual={visual} />);
    expect(screen.getByLabelText(label)).toBeTruthy();
  });

  it('en curso: la franja inferior se llena según el avance; estampado no la necesita', async () => {
    const view = await inTheme(<Seal place="胡同" status="in_progress" visual={0.25} />);
    expect(flatStyle(screen.getByTestId('seal-fill').props.style)).toMatchObject({ width: '25%' });
    await view.rerender(
      <ThemeProvider preference="claro" reduceMotion={false}>
        <Seal place="胡同" status="stamped" visual={1} />
      </ThemeProvider>,
    );
    expect(screen.queryByTestId('seal-fill')).toBeNull();
  });

  it('al estamparse empieza grande (1,2) y baja a 1', async () => {
    await inTheme(<Seal place="胡同" status="stamped" visual={1} animate />);
    expect(scaleOf()).toBe(1.2);
  });

  it('con "reducir movimiento" no cambia de tamaño: solo un fundido', async () => {
    await inTheme(<Seal place="胡同" status="stamped" visual={1} animate />, 'claro', true);
    expect(scaleOf()).toBe(1);
  });

  it('la inclinación se limita a ±4°', async () => {
    await inTheme(<Seal place="胡同" status="upcoming" visual={0} tilt={30} />);
    expect((flatStyle(screen.getByTestId('seal').props.style).transform as Record<string, unknown>[])[1]).toEqual({ rotate: '4deg' });
  });
});

describe('ChoiceGroup', () => {
  const options = [
    { value: 'claro', label: 'Claro' },
    { value: 'oscuro', label: 'Oscuro' },
  ] as const;

  it('es un grupo de radios: la elegida se anuncia y se marca con texto', async () => {
    const onChange = jest.fn();
    await inTheme(<ChoiceGroup label="Tema" options={options} value="claro" onChange={onChange} />);
    expect(screen.getByLabelText('Tema').props.accessibilityRole).toBe('radiogroup');
    const chosen = screen.getByRole('radio', { name: 'Claro, elegido' });
    expect(chosen.props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByText('✓ Claro')).toBeTruthy();
    const other = screen.getByRole('radio', { name: 'Oscuro' });
    expect(flatStyle(other.props.style)).toMatchObject({ minHeight: minTouchTarget, minWidth: minTouchTarget });
    fireEvent.press(other);
    expect(onChange).toHaveBeenCalledWith('oscuro');
  });
});

describe('Toggle', () => {
  it('es un interruptor con su estado en texto y cambia al tocar toda la fila', async () => {
    const onChange = jest.fn();
    await inTheme(<Toggle label="Sonidos" hint="Pincel, madera y acorde" value onChange={onChange} />);
    const toggle = screen.getByRole('switch', { name: 'Sonidos' });
    expect(toggle.props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByText('Sí')).toBeTruthy();
    expect(flatStyle(toggle.props.style)).toMatchObject({ minHeight: minTouchTarget });
    fireEvent.press(toggle);
    expect(onChange).toHaveBeenCalledWith(false);
  });
});
