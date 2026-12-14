import { fireEvent, render, screen } from '@testing-library/react-native';

import { ThemeProvider } from '../../design-system';
import type { LocalDate } from '../../../shared';
import type { PacePlan } from '../application/paceService';
import { PACES } from '../domain/pace';
import { formatLongDate } from './formatDate';
import { PacePicker } from './PacePicker';

const d = (s: string) => s as LocalDate;
const plan: PacePlan = {
  current: 'estandar',
  daysPerWeek: 5,
  options: [
    { pace: PACES.relajado, hsk1: { kind: 'date', date: d('2027-04-01'), studyDays: 80, remaining: 400 }, hsk4: { kind: 'done' } },
    { pace: PACES.estandar, hsk1: { kind: 'date', date: d('2027-02-05'), studyDays: 40, remaining: 400 }, hsk4: { kind: 'date', date: d('2027-12-24'), studyDays: 270, remaining: 2700 } },
    { pace: PACES.intensivo, hsk1: { kind: 'date', date: d('2027-01-08'), studyDays: 20, remaining: 400 }, hsk4: { kind: 'date', date: d('2027-06-18'), studyDays: 135, remaining: 2700 } },
  ],
};

const show = async (onChoose = jest.fn(), disabled = false) => {
  await render(
    <ThemeProvider preference="claro" reduceMotion={false}>
      <PacePicker plan={plan} onChoose={onChoose} disabled={disabled} />
    </ThemeProvider>,
  );
  return onChoose;
};

describe('formatLongDate', () => {
  it.each([
    ['2027-03-03', '3 de marzo de 2027'],
    ['2027-12-24', '24 de diciembre de 2027'],
    ['2028-01-01', '1 de enero de 2028'],
  ])('%s → %s', (iso, text) => expect(formatLongDate(d(iso))).toBe(text));
});

describe('PacePicker', () => {
  it('3 opciones tipo radio; la elegida está marcada con texto y estado', async () => {
    await show();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios.map((r) => r.props.accessibilityState?.checked)).toEqual([false, true, false]);
    expect(screen.getByText('✓ Elegido')).toBeTruthy();
  });

  it('muestra nuevos al día, minutos y fechas en español', async () => {
    await show();
    expect(screen.getByText('10 nuevos al día · 20–30 min')).toBeTruthy();
    expect(screen.getByText('HSK 1: 5 de febrero de 2027')).toBeTruthy();
    expect(screen.getByText('HSK 4: ¡ya lo viste todo!')).toBeTruthy();
    expect(screen.getByText(/5 días por semana/)).toBeTruthy();
  });

  it('el lector de pantalla oye todo junto en cada opción', async () => {
    await show();
    expect(
      screen.getByLabelText('Intensivo. 20 nuevos al día · 45–60 min. Terminarías HSK 1: 8 de enero de 2027; HSK 4: 18 de junio de 2027.'),
    ).toBeTruthy();
  });

  it('tocar una opción la elige; deshabilitado no hace nada', async () => {
    const onChoose = await show();
    await fireEvent.press(screen.getAllByRole('radio')[0]!);
    expect(onChoose).toHaveBeenCalledWith('relajado');
  });

  it('deshabilitado no responde', async () => {
    const onChoose = await show(jest.fn(), true);
    await fireEvent.press(screen.getAllByRole('radio')[2]!);
    expect(onChoose).not.toHaveBeenCalled();
  });
});
