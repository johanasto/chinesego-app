import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Voice } from '../../curriculum';
import { ThemeProvider } from '../../design-system';
import { VoicePicker } from './VoicePicker';

const voice = (id: string, name: string, gender: Voice['gender'], isDefault = false): Voice => ({
  id, name, gender, engine: 'motor', license: 'MIT', isDefault,
});
const VOICES = [voice('kokoro-zf001', 'Mujer 1', 'mujer', true), voice('melo-zh', 'Mujer 2', 'mujer'), voice('kokoro-yunxi', 'Hombre 1', 'hombre')];

const show = async (props: Partial<Parameters<typeof VoicePicker>[0]> = {}) => {
  const onChange = jest.fn();
  const onListen = jest.fn(async () => 'ok' as const);
  await render(
    <ThemeProvider>
      <VoicePicker voices={VOICES} value={null} onChange={onChange} onListen={onListen} {...props} />
    </ThemeProvider>,
  );
  return { onChange, onListen };
};

describe('VoicePicker (RF-11.2)', () => {
  it('muestra cada voz y marca la de por defecto si no se eligió ninguna', async () => {
    await show();
    expect(screen.getByRole('radio', { name: /^Mujer 1 \(por defecto\)/ }).props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByRole('radio', { name: 'Hombre 1' }).props.accessibilityState).toMatchObject({ checked: false });
    expect(screen.getByText(/Todas son voces sintéticas/)).toBeTruthy();
  });

  it('elegir una voz la guarda; elegir la de por defecto guarda null', async () => {
    const { onChange } = await show({ value: 'melo-zh' });
    await fireEvent.press(screen.getByRole('radio', { name: 'Hombre 1' }));
    await fireEvent.press(screen.getByRole('radio', { name: /^Mujer 1 \(por defecto\)/ }));
    expect(onChange.mock.calls).toEqual([['kokoro-yunxi'], [null]]);
  });

  it('una voz guardada que ya no existe se muestra como la de por defecto', async () => {
    await show({ value: 'voz-vieja' });
    expect(screen.getByRole('radio', { name: /^Mujer 1 \(por defecto\)/ }).props.accessibilityState).toMatchObject({ checked: true });
  });

  it('"Escuchar esta voz" usa la voz marcada', async () => {
    const { onListen } = await show({ value: 'melo-zh' });
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar esta voz' }));
    expect(onListen).toHaveBeenCalledWith('melo-zh');
  });

  it('si la muestra no suena, lo dice con texto', async () => {
    await show({ onListen: jest.fn(async () => 'missing' as const) });
    await fireEvent.press(screen.getByRole('button', { name: 'Escuchar esta voz' }));
    expect(screen.getByText('Este audio no está en el teléfono.')).toBeTruthy();
  });

  it('sin voces (contenido de prueba) lo explica y no ofrece elegir', async () => {
    await show({ voices: [] });
    expect(screen.getByText('Este contenido aún no trae audio.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Escuchar esta voz' })).toBeNull();
  });
});
