// Lo que la pantalla necesita para mostrar una actividad (contracts/pantallas.md).
// Las opciones se barajan con una semilla fija: al retomar, la pregunta es la misma.
import type { Item } from '../../curriculum';
import { shuffle } from '../../../shared';
import type { Activity } from '../domain/composeSession';

export type ChoiceOption = { readonly id: string; readonly label: string };

export type ExerciseView =
  | { readonly type: 'audio_to_meaning'; readonly item: Item; readonly options: readonly ChoiceOption[]; readonly correctId: string }
  | {
      readonly type: 'complete_chunk';
      readonly item: Item;
      readonly before: string;
      readonly after: string;
      readonly translation: string;
      readonly options: readonly ChoiceOption[];
      readonly correctId: string;
    }
  | { readonly type: 'meaning_to_speech'; readonly item: Item }
  | { readonly type: 'hanzi_to_reading'; readonly item: Item };

const OPTION_COUNT = 4;

export const buildExerciseView = (activity: Activity, item: Item, sameLevel: readonly Item[], seed: string): ExerciseView => {
  const others = sameLevel.filter((other) => other.id !== item.id);

  if (activity.exerciseType === 'audio_to_meaning') {
    const distractors = shuffle(
      others.filter((o) => o.es !== item.es),
      `${seed}:d`,
    ).slice(0, OPTION_COUNT - 1);
    const options = shuffle([item, ...distractors].map((i) => ({ id: i.id, label: i.es })), `${seed}:o`);
    return { type: 'audio_to_meaning', item, options, correctId: item.id };
  }

  if (activity.exerciseType === 'complete_chunk') {
    const example = item.examples.find((e) => e.hanzi.includes(item.hanzi));
    if (example) {
      const at = example.hanzi.indexOf(item.hanzi);
      const distractors = shuffle(
        others.filter((o) => o.kind === item.kind && o.hanzi !== item.hanzi),
        `${seed}:d`,
      ).slice(0, OPTION_COUNT - 1);
      const options = shuffle([item, ...distractors].map((i) => ({ id: i.id, label: i.hanzi })), `${seed}:o`);
      return {
        type: 'complete_chunk',
        item,
        before: example.hanzi.slice(0, at),
        after: example.hanzi.slice(at + item.hanzi.length),
        translation: example.es,
        options,
        correctId: item.id,
      };
    }
    return { type: 'hanzi_to_reading', item }; // sin ejemplo que lo contenga
  }

  return { type: activity.exerciseType, item };
};
