import {
  decideReminder,
  normalizeTime,
  pickPlacementItems,
  PLACEMENT_SIZE,
  placementOutcome,
  reminderText,
  validatePlan,
  type ReminderSituation,
} from './onboarding';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

describe('prueba de nivel (RF-01)', () => {
  it('son 30 ítems repartidos de principio a fin de HSK 1', () => {
    const picked = pickPlacementItems(range(400));
    expect(PLACEMENT_SIZE).toBe(30);
    expect(picked).toHaveLength(30);
    expect(picked[0]).toBe(0);
    expect(picked.at(-1)).toBeGreaterThan(380);
    expect(new Set(picked).size).toBe(30);
    expect([...picked].sort((a, b) => a - b)).toEqual(picked);
  });

  it.each([0, 11, 30])('con %d ítems disponibles (≤ 30) se usan todos', (n) => {
    expect(pickPlacementItems(range(n))).toEqual(range(n));
  });

  it('31 ítems: 30 sin repetir', () => {
    expect(new Set(pickPlacementItems(range(31))).size).toBe(30);
  });

  // Valores límite: 0 y 30 aciertos.
  it('0 aciertos: nada se marca como visto', () => {
    expect(placementOutcome(range(30).map((i) => ({ itemId: i, correct: false })))).toEqual({ known: [], total: 30, correct: 0 });
  });

  it('30 aciertos: los 30 quedan como vistos', () => {
    const outcome = placementOutcome(range(30).map((i) => ({ itemId: i, correct: true })));
    expect(outcome.correct).toBe(30);
    expect(outcome.known).toEqual(range(30));
  });

  it('un ítem repetido cuenta una sola vez', () => {
    expect(placementOutcome([{ itemId: 1, correct: true }, { itemId: 1, correct: true }]).known).toEqual([1]);
  });
});

describe('plan "después de ___, en ___" (RF-18)', () => {
  const plan = { cue: 'almorzar', place: 'la cocina', time: '14:00' };

  it('un plan completo es válido', () => expect(validatePlan(plan)).toBeNull());

  it.each([
    [{ cue: '  ' }, 'missing_cue'],
    [{ place: '' }, 'missing_place'],
    [{ time: '24:00' }, 'invalid_time'],
    [{ time: '14:60' }, 'invalid_time'],
    [{ time: '2pm' }, 'invalid_time'],
    [{ cue: 'x'.repeat(61) }, 'too_long'],
  ] as const)('%p → %s', (change, error) => expect(validatePlan({ ...plan, ...change })).toBe(error));

  it.each([
    ['00:00', '00:00'],
    ['23:59', '23:59'],
    ['7:5', '07:05'],
    ['7.30', '07:30'],
    ['14h00', '14:00'],
    ['25:00', '25:00'],
    ['hola', 'hola'],
  ])('normalizeTime(%p) → %p', (input, output) => expect(normalizeTime(input)).toBe(output));

  it('el texto del recordatorio invita sin culpa', () => {
    const text = reminderText(plan);
    expect(text.body).toBe('Después de almorzar, en la cocina. Unos minutos bastan.');
    expect(`${text.title} ${text.body}`).not.toMatch(/racha|perd|olvid|debes|no has/i);
  });
});

// Tabla de decisión del recordatorio (T045): plan × plataforma × permiso × sesión completa.
describe('decideReminder', () => {
  const base: ReminderSituation = { hasPlan: true, supported: true, permission: 'granted', sessionCompletedToday: false };
  it.each([
    [{ hasPlan: false }, 'none'],
    [{ hasPlan: false, supported: false }, 'none'],
    [{ supported: false }, 'in_app'],
    [{ supported: false, permission: 'denied' }, 'in_app'],
    [{ permission: 'denied' }, 'explain_permission'],
    [{ permission: 'denied', sessionCompletedToday: true }, 'explain_permission'],
    [{}, 'schedule_from_today'],
    [{ permission: 'undetermined' }, 'schedule_from_today'],
    [{ sessionCompletedToday: true }, 'schedule_from_tomorrow'],
  ] as const)('%p → %s', (change, decision) => expect(decideReminder({ ...base, ...change })).toBe(decision));
});
