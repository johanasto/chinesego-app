// Prueba humo de la cadena de pruebas (T005): Jest, Testing Library y fast-check funcionan.
import { render, screen } from '@testing-library/react-native';
import * as fc from 'fast-check';
import { Text } from 'react-native';

describe('cadena de pruebas', () => {
  it('renderiza un componente y lo encuentra por su texto', async () => {
    await render(<Text>你好</Text>);
    expect(screen.getByText('你好')).toBeTruthy();
  });

  it('ejecuta una propiedad con fast-check', () => {
    fc.assert(fc.property(fc.integer(), fc.integer(), (a, b) => a + b === b + a));
  });
});
