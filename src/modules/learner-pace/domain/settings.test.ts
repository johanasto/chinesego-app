import { DEFAULT_SETTINGS, parseSettings } from './settings';

describe('parseSettings', () => {
  it('sin datos devuelve los valores por defecto', () => {
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('basura')).toEqual(DEFAULT_SETTINGS);
  });

  it('conserva los valores válidos', () => {
    const custom = { ...DEFAULT_SETTINGS, pace: 'intensivo', targetRetention: 0.85, reminderTime: '07:30', reduceMotion: true };
    expect(parseSettings(custom)).toEqual(custom);
  });

  // Valores límite de cada rango (data-model.md §2).
  it.each([
    ['targetRetention', 0.79, 0.9],
    ['targetRetention', 0.8, 0.8],
    ['targetRetention', 0.95, 0.95],
    ['targetRetention', 0.96, 0.9],
    ['audioRate', 0.49, 1],
    ['audioRate', 0.5, 0.5],
    ['audioRate', 1.25, 1.25],
    ['audioRate', 1.26, 1],
    ['minDaysPerWeek', 0, 5],
    ['minDaysPerWeek', 1, 1],
    ['minDaysPerWeek', 7, 7],
    ['minDaysPerWeek', 8, 5],
    ['minDaysPerWeek', 2.5, 5],
    ['reminderTime', '24:00', null],
    ['reminderTime', '23:59', '23:59'],
    ['pace', 'turbo', 'estandar'],
    // Voz (RF-11.2): null = la voz por defecto del paquete.
    ['voice', 'melo-zh', 'melo-zh'],
    ['voice', 'kokoro-yunjian', 'kokoro-yunjian'],
    ['voice', null, null],
    ['voice', '', null],
    ['voice', 'Voz Rara', null],
    ['voice', 7, null],
  ])('%s = %p → %p', (field, value, expected) => {
    expect(parseSettings({ [field]: value })[field as keyof typeof DEFAULT_SETTINGS]).toBe(expected);
  });
});
