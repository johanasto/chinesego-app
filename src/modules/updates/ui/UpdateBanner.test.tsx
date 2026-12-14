import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { ThemeProvider } from '../../design-system';
import { createFakeUpdates } from '../adapters/fakeUpdates';
import { UpdateBanner } from './UpdateBanner';

describe('UpdateBanner (RF-17a)', () => {
  it('no se ve hasta que hay una versión descargada; al pulsar, reinicia', async () => {
    const fake = createFakeUpdates();
    await render(
      <ThemeProvider preference="claro">
        <UpdateBanner updates={fake.updates} />
      </ThemeProvider>,
    );
    expect(screen.queryByText('Nueva versión lista')).toBeNull();

    fake.publish();
    await act(async () => fake.updates.check());
    expect(screen.getByText('Nueva versión lista')).toBeTruthy();

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Nueva versión lista: reiniciar la app' })));
    expect(fake.restarts).toHaveLength(1);
    expect(screen.queryByText('Nueva versión lista')).toBeNull();
  });
});
