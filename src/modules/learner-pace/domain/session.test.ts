import { asInstant, asItemId, asLearnerId, asSessionId, toLocalDate } from '../../../shared';
import type { Activity } from './composeSession';
import { currentActivity, planSession, RESUME_WINDOW_MS, shouldResume, start, withProgress } from './session';

const at = (d: number, h: number, m = 0, s = 0) => asInstant(new Date(2026, 11, d, h, m, s).getTime());
const act = (n: number): Activity => ({ kind: 'review', itemId: asItemId(`w${n}`), exerciseType: 'hanzi_to_reading' });
const plan = (count = 3, now = at(13, 20)) =>
  planSession(asSessionId('s1'), asLearnerId('l1'), Array.from({ length: count }, (_, i) => act(i)), toLocalDate(now), now);

// Transiciones de estado (docs/estrategia-pruebas.md §6).
describe('StudySession · transiciones', () => {
  it('planned → in_progress → completed', () => {
    let s = plan();
    expect(s.status).toBe('planned');
    s = start(s, at(13, 20, 1));
    expect(s).toMatchObject({ status: 'in_progress', startedAt: at(13, 20, 1) });
    s = withProgress(s, 1, at(13, 20, 2));
    expect(s).toMatchObject({ status: 'in_progress', cursor: 1 });
    s = withProgress(s, 3, at(13, 20, 3));
    expect(s).toMatchObject({ status: 'completed', cursor: 3, completedAt: at(13, 20, 3) });
    expect(currentActivity(s)).toBeNull();
  });

  it('una sesión sin actividades nace completada', () => {
    expect(plan(0).status).toBe('completed');
  });

  it('el avance nunca supera el total ni baja de 0', () => {
    expect(withProgress(start(plan(), at(13, 20)), 99, at(13, 21)).cursor).toBe(3);
    expect(withProgress(start(plan(), at(13, 20)), -5, at(13, 21)).cursor).toBe(0);
  });

  it('una sesión completada no cambia más', () => {
    const done = withProgress(plan(), 3, at(13, 21));
    expect(withProgress(done, 1, at(13, 22))).toBe(done);
    expect(start(done, at(13, 22))).toBe(done);
  });

  it('retomar: la actividad actual es la del cursor', () => {
    const s = withProgress(start(plan(), at(13, 20)), 2, at(13, 21));
    expect(currentActivity(s)?.itemId).toBe('w2');
  });
});

describe('StudySession · medianoche y retomar', () => {
  it('una sesión empezada a las 23:50 pertenece a ese día aunque termine después de medianoche', () => {
    let s = start(plan(3, at(13, 23, 50)), at(13, 23, 50));
    s = withProgress(s, 3, at(14, 0, 10));
    expect(s.studyDate).toBe('2026-12-13');
    expect(s.status).toBe('completed');
  });

  it('a las 00:10 se retoma la sesión sin terminar de las 23:50', () => {
    const s = withProgress(start(plan(3, at(13, 23, 50)), at(13, 23, 50)), 1, at(13, 23, 55));
    expect(shouldResume(s, toLocalDate(at(14, 0, 10)), at(14, 0, 10))).toBe(true);
  });

  it('al día siguiente por la tarde ya no se retoma: toca la sesión de hoy', () => {
    const s = withProgress(start(plan(3, at(13, 23, 50)), at(13, 23, 50)), 1, at(13, 23, 55));
    expect(shouldResume(s, toLocalDate(at(14, 19)), at(14, 19))).toBe(false);
  });

  it('valor límite de la ventana de 3 horas', () => {
    const s = withProgress(start(plan(3, at(13, 22)), at(13, 22)), 1, at(13, 22));
    expect(shouldResume(s, '2026-12-14' as never, asInstant(s.updatedAt + RESUME_WINDOW_MS))).toBe(true);
    expect(shouldResume(s, '2026-12-14' as never, asInstant(s.updatedAt + RESUME_WINDOW_MS + 1))).toBe(false);
  });

  it('con el reloj atrasado no se retoma una sesión de otro día', () => {
    const s = withProgress(start(plan(3, at(13, 22)), at(13, 22)), 1, at(13, 22));
    expect(shouldResume(s, toLocalDate(at(12, 21)), at(12, 21))).toBe(false);
  });

  it('una sesión de hoy siempre es la de hoy (completada o no)', () => {
    const done = withProgress(plan(), 3, at(13, 21));
    expect(shouldResume(done, toLocalDate(at(13, 22)), at(13, 22))).toBe(true);
  });
});
