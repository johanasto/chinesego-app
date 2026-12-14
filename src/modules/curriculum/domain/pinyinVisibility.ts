// RF-03: ¿se muestra el pinyin de un ítem? Depende del modo elegido y de cuántas veces
// lo ha acertado el estudiante (ReviewCard.successCount).
export type PinyinMode = 'siempre' | 'desvanecido' | 'nunca';

/** Con "desvanecido", el pinyin se oculta a partir de este número de aciertos. */
export const FADE_AFTER_SUCCESSES = 3;

export const pinyinVisibility = (mode: PinyinMode, successCount: number): boolean => {
  switch (mode) {
    case 'siempre':
      return true;
    case 'nunca':
      return false;
    case 'desvanecido':
      return !(successCount >= FADE_AFTER_SUCCESSES);
  }
};
