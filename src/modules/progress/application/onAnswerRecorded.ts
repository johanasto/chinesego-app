// T056: progress escucha cada respuesta guardada (AnswerRecorded) y actualiza el día de
// estudio, el progreso del ítem y el sello de su unidad. learner-pace no conoce a progress.
import type { ContentRepository } from '../../curriculum';
import type { StudyEvents } from '../../learner-pace';
import type { EventBus, Unsubscribe } from '../../../shared';
import { applyAnswer, evaluateSeal } from '../domain/seals';
import { deltaForAnswer, effectiveStudyDate } from '../domain/weeks';
import type { ProgressRepository } from '../ports/progressRepository';

export type TrackProgressDeps = { readonly progress: ProgressRepository; readonly content: ContentRepository };

export const recordAnswer = async ({ progress, content }: TrackProgressDeps, e: StudyEvents['AnswerRecorded']): Promise<void> => {
  const [latest, items, seals, item] = await Promise.all([
    progress.latestDay(e.learnerId),
    progress.itemProgress(e.learnerId),
    progress.getSeals(e.learnerId),
    content.getItem(e.itemId),
  ]);
  const date = effectiveStudyDate(e.studyDate, latest);
  const itemProgress = applyAnswer(items.get(e.itemId) ?? null, { itemId: e.itemId, remembered: e.rating !== 'again', date });

  const unit = item?.unitId ? (await content.listUnits(item.level)).find((u) => u.id === item.unitId) : undefined;
  const changedSeals = [];
  if (unit) {
    const prev = seals.find((s) => s.unitId === unit.id) ?? null;
    const next = evaluateSeal(prev, unit, new Map(items).set(e.itemId, itemProgress), e.at);
    if (next !== prev) changedSeals.push(next);
  }

  await progress.record(e.learnerId, {
    date,
    delta: deltaForAnswer({ elapsedMs: e.elapsedMs, spoken: e.exerciseType === 'meaning_to_speech' }),
    item: itemProgress,
    seals: changedSeals,
  });
};

export const trackProgress = (events: EventBus<StudyEvents>, deps: TrackProgressDeps): Unsubscribe =>
  events.on('AnswerRecorded', (e) => recordAnswer(deps, e));
