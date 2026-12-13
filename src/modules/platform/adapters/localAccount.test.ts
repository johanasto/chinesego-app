import { asLearnerId } from '../../../shared';
import { createLocalAuth, everythingIncluded, noSync } from './localAccount';

describe('puertos locales de la v0.1', () => {
  it('AuthPort devuelve el estudiante local', async () => {
    const auth = createLocalAuth(async () => asLearnerId('local-1'));
    await expect(auth.currentLearner()).resolves.toBe('local-1');
  });
  it('SyncPort responde que no está disponible, sin lanzar errores', async () => {
    await expect(noSync.sync()).resolves.toEqual({ ok: false, error: 'not_available' });
  });
  it('EntitlementsPort permite todo', () => {
    expect(everythingIncluded.has('cualquier-cosa')).toBe(true);
  });
});
