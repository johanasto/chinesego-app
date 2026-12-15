import { pickVoice } from './voice';

describe('pickVoice (RF-11.2)', () => {
  const available = ['kokoro-zf001', 'melo-zh'];

  it('usa la voz elegida si el audio existe en ella', () => {
    expect(pickVoice(available, 'melo-zh', 'kokoro-zf001')).toBe('melo-zh');
  });

  it('sin voz elegida (null) usa la voz por defecto', () => {
    expect(pickVoice(available, null, 'kokoro-zf001')).toBe('kokoro-zf001');
  });

  it('si el audio no existe en la voz elegida, vuelve a la voz por defecto', () => {
    expect(pickVoice(available, 'kokoro-yunjian', 'kokoro-zf001')).toBe('kokoro-zf001');
  });

  it('si tampoco está en la de por defecto, usa la primera que haya', () => {
    expect(pickVoice(['melo-zh'], 'kokoro-yunjian', 'kokoro-zf001')).toBe('melo-zh');
  });

  it('sin ninguna voz no hay audio', () => {
    expect(pickVoice([], 'melo-zh', 'kokoro-zf001')).toBeNull();
  });
});
