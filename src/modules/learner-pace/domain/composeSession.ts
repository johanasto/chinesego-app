// Composición de la sesión diaria (RF-06, RF-06.1). Función pura: mismas entradas, misma sesión.
//
// Reglas:
// 1. Repasos: todas las tarjetas vencidas, de la más atrasada a la más reciente.
// 2. Nuevos: hasta el número del ritmo.
// 3. Producción (decirlo en voz alta): el 30 % del total; primero sobre los ítems nuevos de
//    hoy, luego sobre ítems vistos que no vencen, luego sobre los repasos de hoy.
// 4. Si la sesión estimada supera el tope (máximo del ritmo × 1,2), se quitan primero
//    ítems nuevos y, solo si no queda ninguno, los repasos menos atrasados.
// 5. Escuchar + hablar ≈ 65 %: los nuevos se presentan con audio, la producción es oral y
//    uno de cada tres repasos es de audio.
// 6. Sin jerga de internet si está desactivada (RF-11).
import type { ItemId } from '../../../shared';
import { sessionCapSeconds, type Pace } from './pace';

export type ExerciseType = 'audio_to_meaning' | 'meaning_to_speech' | 'hanzi_to_reading' | 'complete_chunk';
export type ActivityKind = 'review' | 'new' | 'production';

export type Activity = {
  readonly kind: ActivityKind;
  readonly itemId: ItemId;
  readonly exerciseType: ExerciseType;
};

export type Candidate = {
  readonly itemId: ItemId;
  readonly isChunk: boolean;
  readonly hasExample: boolean;
  readonly isSlang: boolean;
};

export type ComposeInput = {
  readonly pace: Pace;
  readonly due: readonly Candidate[];
  readonly newCandidates: readonly Candidate[];
  readonly practicePool: readonly Candidate[];
  readonly slangEnabled: boolean;
};

/** Segundos estimados por actividad (se ajustarán con datos reales de uso). */
export const SECONDS = { review: 20, new: 60, production: 45 } as const;
export const PRODUCTION_SHARE = 0.3;

const productionCount = (others: number) => Math.round((PRODUCTION_SHARE / (1 - PRODUCTION_SHARE)) * others);

const estimate = (reviews: number, fresh: number, production: number) =>
  reviews * SECONDS.review + fresh * SECONDS.new + production * SECONDS.production;

const reviewExercise = (candidate: Candidate, index: number): ExerciseType => {
  switch (index % 3) {
    case 0:
      return 'audio_to_meaning';
    case 2:
      return candidate.isChunk && candidate.hasExample ? 'complete_chunk' : 'hanzi_to_reading';
    default:
      return 'hanzi_to_reading';
  }
};

export const composeSession = (input: ComposeInput): Activity[] => {
  const allowed = (c: Candidate) => input.slangEnabled || !c.isSlang;
  const due = input.due.filter(allowed);
  const fresh = input.newCandidates.filter(allowed);
  const cap = sessionCapSeconds(input.pace);

  let reviews = due.length;
  let newCount = Math.min(input.pace.newPerDay, fresh.length);

  const productionPool = (r: number, n: number): Candidate[] => {
    const inSession = new Set([...due.slice(0, r), ...fresh.slice(0, n)].map((c) => c.itemId));
    const unique = new Map<ItemId, Candidate>();
    const add = (c: Candidate) => {
      if (!unique.has(c.itemId)) unique.set(c.itemId, c);
    };
    fresh.slice(0, n).forEach(add);
    input.practicePool.filter(allowed).filter((c) => !inSession.has(c.itemId)).forEach(add);
    due.slice(0, r).forEach(add);
    return [...unique.values()];
  };
  const productionFor = (r: number, n: number) => Math.min(productionCount(r + n), productionPool(r, n).length);

  // Regla 4: recortar hasta que quepa en el tope.
  while (estimate(reviews, newCount, productionFor(reviews, newCount)) > cap) {
    if (newCount > 0) newCount -= 1;
    else if (reviews > 0) reviews -= 1;
    else break;
  }

  const production = productionPool(reviews, newCount).slice(0, productionFor(reviews, newCount));
  return [
    ...due.slice(0, reviews).map((c, i): Activity => ({ kind: 'review', itemId: c.itemId, exerciseType: reviewExercise(c, i) })),
    ...fresh.slice(0, newCount).map((c): Activity => ({ kind: 'new', itemId: c.itemId, exerciseType: 'audio_to_meaning' })),
    ...production.map((c): Activity => ({ kind: 'production', itemId: c.itemId, exerciseType: 'meaning_to_speech' })),
  ];
};

export const estimateSeconds = (activities: readonly Activity[]): number =>
  activities.reduce((total, a) => total + SECONDS[a.kind], 0);
