import { hasRecording, nextRecordingState, type RecordingEvent, type RecordingState } from './recording';

const run = (events: RecordingEvent[], from: RecordingState = 'idle') => events.reduce(nextRecordingState, from);

// Transiciones de estado (T050): camino feliz, interrupción, permiso negado y eventos no válidos.
describe('máquina de estados de la grabación', () => {
  it('idle → recording → recorded → playing ⇄ recorded → discarded', () => {
    expect(run(['start'])).toBe('recording');
    expect(run(['start', 'stop'])).toBe('recorded');
    expect(run(['start', 'stop', 'play'])).toBe('playing');
    expect(run(['start', 'stop', 'play', 'playbackEnded'])).toBe('recorded');
    expect(run(['start', 'stop', 'play', 'playbackEnded', 'play', 'playbackEnded'])).toBe('recorded');
    expect(run(['start', 'stop', 'play', 'playbackEnded', 'discard'])).toBe('discarded');
  });

  it('una interrupción mientras graba vuelve a idle (no queda media grabación)', () => {
    expect(run(['start', 'interrupt'])).toBe('idle');
  });

  it('una interrupción mientras suena conserva la grabación', () => {
    expect(run(['start', 'stop', 'play', 'interrupt'])).toBe('recorded');
  });

  it('grabar otra vez desde "recorded" sustituye la anterior', () => {
    expect(run(['start', 'stop', 'start'])).toBe('recording');
  });

  it.each(['idle', 'recording', 'recorded', 'playing'] as const)('permiso negado desde %s → unavailable', (state) => {
    expect(nextRecordingState(state, 'permissionDenied')).toBe('unavailable');
  });

  it('unavailable y discarded son finales', () => {
    for (const event of ['start', 'stop', 'play', 'discard', 'interrupt', 'playbackEnded'] as const) {
      expect(nextRecordingState('unavailable', event)).toBe('unavailable');
      expect(nextRecordingState('discarded', event)).toBe('discarded');
    }
    expect(nextRecordingState('discarded', 'permissionDenied')).toBe('discarded');
  });

  // Tabla completa de eventos no válidos: el estado no cambia.
  it.each([
    ['idle', 'stop'],
    ['idle', 'play'],
    ['idle', 'playbackEnded'],
    ['idle', 'interrupt'],
    ['recording', 'start'],
    ['recording', 'play'],
    ['recording', 'discard'],
    ['recorded', 'stop'],
    ['recorded', 'playbackEnded'],
    ['playing', 'start'],
    ['playing', 'play'],
    ['playing', 'stop'],
  ] as const)('%s + %s no cambia nada', (state, event) => {
    expect(nextRecordingState(state, event)).toBe(state);
  });

  it('se puede escuchar solo con grabación hecha', () => {
    expect((['unavailable', 'idle', 'recording', 'recorded', 'playing', 'discarded'] as const).filter(hasRecording)).toEqual([
      'recorded',
      'playing',
    ]);
  });
});
