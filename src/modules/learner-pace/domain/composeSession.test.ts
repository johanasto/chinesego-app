import * as fc from 'fast-check';

import { asItemId } from '../../../shared';
import { composeSession, estimateSeconds, type Activity, type Candidate, type ComposeInput } from './composeSession';
import { PACES, sessionCapSeconds } from './pace';

const items = (prefix: string, n: number, extra: Partial<Candidate> = {}): Candidate[] =>
  Array.from({ length: n }, (_, i) => ({
    itemId: asItemId(`${prefix}${String(i).padStart(4, '0')}`),
    isChunk: false,
    hasExample: false,
    isSlang: false,
    ...extra,
  }));

const input = (over: Partial<ComposeInput> = {}): ComposeInput => ({
  pace: PACES.estandar,
  due: items('d', 25),
  newCandidates: items('n', 100),
  practicePool: items('p', 100),
  slangEnabled: true,
  ...over,
});

const count = (session: Activity[], kind: Activity['kind']) => session.filter((a) => a.kind === kind).length;
const share = (session: Activity[], kind: Activity['kind']) => count(session, kind) / session.length;
const listenOrSpeak = (session: Activity[]) =>
  session.filter((a) => a.exerciseType === 'audio_to_meaning' || a.exerciseType === 'meaning_to_speech').length / session.length;

// Tabla de decisión (docs/estrategia-pruebas.md §6): estado estable, sin repasos, exceso de repasos, jerga.
describe('composeSession', () => {
  it('estado estable (Estándar): 50/20/30 ± 10 % y escuchar + hablar ≈ 65 %', () => {
    const session = composeSession(input());
    expect(count(session, 'new')).toBe(10);
    expect(share(session, 'review')).toBeCloseTo(0.5, 1);
    expect(share(session, 'new')).toBeCloseTo(0.2, 1);
    expect(share(session, 'production')).toBeCloseTo(0.3, 1);
    expect(listenOrSpeak(session)).toBeGreaterThanOrEqual(0.55);
    expect(listenOrSpeak(session)).toBeLessThanOrEqual(0.75);
    expect(estimateSeconds(session)).toBeLessThanOrEqual(sessionCapSeconds(PACES.estandar));
  });

  it.each(['relajado', 'estandar', 'intensivo'] as const)('cada ritmo usa sus nuevos por día (%s)', (pace) => {
    const due = items('d', Math.round(PACES[pace].newPerDay * 2.5));
    const session = composeSession(input({ pace: PACES[pace], due }));
    expect(count(session, 'new')).toBe(PACES[pace].newPerDay);
  });

  it('primer día (sin repasos ni ítems vistos): nuevos y producción sobre ellos', () => {
    const session = composeSession(input({ due: [], practicePool: [] }));
    expect(count(session, 'review')).toBe(0);
    expect(count(session, 'new')).toBe(10);
    expect(count(session, 'production')).toBe(4);
    const fresh = new Set(session.filter((a) => a.kind === 'new').map((a) => a.itemId));
    session.filter((a) => a.kind === 'production').forEach((a) => expect(fresh.has(a.itemId)).toBe(true));
  });

  it('sin nada que estudiar devuelve una sesión vacía', () => {
    expect(composeSession(input({ due: [], newCandidates: [], practicePool: [] }))).toEqual([]);
  });

  it('con demasiados repasos se quitan primero los nuevos y se respeta el tope (RF-06.1)', () => {
    const session = composeSession(input({ due: items('d', 60) }));
    expect(count(session, 'new')).toBe(0);
    expect(estimateSeconds(session)).toBeLessThanOrEqual(sessionCapSeconds(PACES.estandar));
  });

  it('con muchísimos repasos se hacen primero los más atrasados', () => {
    const due = items('d', 300);
    const session = composeSession(input({ due }));
    const reviewed = session.filter((a) => a.kind === 'review').map((a) => a.itemId);
    expect(reviewed).toEqual(due.slice(0, reviewed.length).map((c) => c.itemId));
    expect(reviewed.length).toBeLessThan(300);
  });

  it('con la jerga desactivada no aparece ningún ítem de internet (RF-11)', () => {
    const slang = items('s', 20, { isSlang: true });
    const session = composeSession(
      input({ slangEnabled: false, due: [...slang.slice(0, 5), ...items('d', 20)], newCandidates: [...slang, ...items('n', 50)], practicePool: slang }),
    );
    expect(session.some((a) => a.itemId.startsWith('s'))).toBe(false);
  });

  it('los chunks con ejemplo se repasan también completando la frase', () => {
    const session = composeSession(input({ due: items('d', 6, { isChunk: true, hasExample: true }) }));
    expect(session.some((a) => a.exerciseType === 'complete_chunk')).toBe(true);
    const words = composeSession(input({ due: items('d', 6) }));
    expect(words.some((a) => a.exerciseType === 'complete_chunk')).toBe(false);
  });

  it('nuevos con audio primero; producción siempre oral', () => {
    const session = composeSession(input());
    session.filter((a) => a.kind === 'new').forEach((a) => expect(a.exerciseType).toBe('audio_to_meaning'));
    session.filter((a) => a.kind === 'production').forEach((a) => expect(a.exerciseType).toBe('meaning_to_speech'));
  });

  // Propiedades para cualquier combinación de entradas.
  it('propiedad: tope de tiempo, sin repetidos por tipo y solo repasos de lo vencido', () => {
    const pace = fc.constantFrom(PACES.relajado, PACES.estandar, PACES.intensivo);
    fc.assert(
      fc.property(pace, fc.nat(400), fc.nat(60), fc.nat(60), fc.boolean(), (p, d, n, pool, slang) => {
        const due = items('d', d, { isSlang: d % 7 === 0 });
        const session = composeSession({ pace: p, due, newCandidates: items('n', n), practicePool: items('p', pool), slangEnabled: slang });
        expect(estimateSeconds(session)).toBeLessThanOrEqual(sessionCapSeconds(p));
        for (const kind of ['review', 'new', 'production'] as const) {
          const ids = session.filter((a) => a.kind === kind).map((a) => a.itemId);
          expect(new Set(ids).size).toBe(ids.length);
        }
        const dueIds = new Set(due.map((c) => c.itemId));
        session.filter((a) => a.kind === 'review').forEach((a) => expect(dueIds.has(a.itemId)).toBe(true));
        expect(count(session, 'new')).toBeLessThanOrEqual(p.newPerDay);
        if (count(session, 'review') < due.filter((c) => slang || !c.isSlang).length) expect(count(session, 'new')).toBe(0);
      }),
      { numRuns: 300 },
    );
  });
});
