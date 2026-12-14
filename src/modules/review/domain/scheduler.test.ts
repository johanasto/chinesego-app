import * as fc from 'fast-check';

import { asInstant, asItemId, asLearnerId, isOk } from '../../../shared';
import { RATINGS, type Rating } from './reviewCard';
import { createScheduler, MAX_RETENTION, MIN_RETENTION, type Scheduler } from './scheduler';

const NOW = asInstant(Date.UTC(2026, 11, 14, 10, 0, 0));
const DAY = 86_400_000;
const learner = asLearnerId('l1');
const item = asItemId('w0001');

const scheduler = (retention?: number): Scheduler => {
  const result = createScheduler(retention);
  if (!isOk(result)) throw new Error(result.error);
  return result.value;
};

describe('createScheduler · retención objetivo (valores límite, RF-05)', () => {
  it.each([
    [0.79, false],
    [0.8, true],
    [0.9, true],
    [0.95, true],
    [0.96, false],
    [Number.NaN, false],
  ])('retención %p → válida: %p', (retention, valid) => {
    expect(createScheduler(retention).ok).toBe(valid);
  });

  it('expone los límites del rango', () => {
    expect([MIN_RETENTION, MAX_RETENTION]).toEqual([0.8, 0.95]);
  });
});

describe('Scheduler', () => {
  it('una tarjeta nueva vence ahora y no tiene historial', () => {
    const card = scheduler().newCard(learner, item, NOW);
    expect(card).toMatchObject({ state: 'new', due: NOW, reps: 0, lapses: 0, lastReview: null, successCount: 0 });
  });

  it('responder "bien" a una tarjeta nueva la pone en aprendizaje y la programa más tarde', () => {
    const s = scheduler();
    const next = s.next(s.newCard(learner, item, NOW), NOW, 'good');
    expect(next.state).toBe('learning');
    expect(next.due).toBeGreaterThan(NOW);
    expect(next.reps).toBe(1);
    expect(next.successCount).toBe(1);
    expect(next.lastReview).toBe(NOW);
  });

  it('"otra vez" sobre una tarjeta en repaso la pasa a reaprendizaje y suma un fallo', () => {
    const s = scheduler();
    let card = s.newCard(learner, item, NOW);
    card = s.next(card, NOW, 'easy');
    expect(card.state).toBe('review');
    const later = asInstant(card.due + DAY);
    const failed = s.next(card, later, 'again');
    expect(failed.state).toBe('relearning');
    expect(failed.lapses).toBe(1);
    expect(failed.successCount).toBe(card.successCount);
  });

  it('una retención más alta programa repasos más pronto', () => {
    const graduate = (s: Scheduler) => {
      let card = s.next(s.newCard(learner, item, NOW), NOW, 'easy');
      card = s.next(card, card.due, 'good');
      return card.due - NOW;
    };
    expect(graduate(scheduler(0.95))).toBeLessThan(graduate(scheduler(0.8)));
  });

  it('respeta "suspendida" y los ids al responder', () => {
    const s = scheduler();
    const card = { ...s.newCard(learner, item, NOW), suspended: true };
    expect(s.next(card, NOW, 'good')).toMatchObject({ suspended: true, learnerId: learner, itemId: item });
  });

  // Propiedad: con cualquier secuencia de respuestas, la fecha de repaso nunca queda en el pasado
  // y los contadores nunca bajan (docs/estrategia-pruebas.md §6).
  it('propiedad: due ≥ ahora, reps crece de 1 en 1, lapses nunca baja', () => {
    const rating = fc.constantFrom<Rating>(...RATINGS);
    fc.assert(
      fc.property(fc.array(fc.tuple(rating, fc.integer({ min: 0, max: 40 * DAY })), { minLength: 1, maxLength: 25 }), (steps) => {
        const s = scheduler();
        let now = NOW;
        let card = s.newCard(learner, item, now);
        for (const [answer, wait] of steps) {
          now = asInstant(Math.max(now, card.due) + wait);
          const next = s.next(card, now, answer);
          expect(next.due).toBeGreaterThanOrEqual(now);
          expect(next.reps).toBe(card.reps + 1);
          expect(next.lapses).toBeGreaterThanOrEqual(card.lapses);
          expect(next.stability).toBeGreaterThan(0);
          card = next;
        }
      }),
      { numRuns: 200 },
    );
  });
});
