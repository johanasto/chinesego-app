// Caso de uso de los ajustes (US7, RF-11): leer y cambiar, con sus efectos sobre el estudio.
import { isSlang, type ContentRepository } from '../../curriculum';
import type { ReviewCardRepository } from '../../review';
import { err, ok, type LearnerId, type Result } from '../../../shared';
import { parseSettings, type Settings } from '../domain/settings';
import type { SettingsRepository } from '../ports/repositories';
import type { StudyService } from './studyService';

export type SettingsPatch = Partial<Settings>;
export type SettingsError = { readonly kind: 'invalid'; readonly fields: readonly (keyof Settings)[] };

export type SettingsService = {
  get(learnerId: LearnerId): Promise<Settings>;
  /**
   * Guarda los campos del parche. Si alguno no es válido no se guarda nada.
   * Efectos: la jerga desactivada suspende (sin borrar) sus tarjetas y la activada las
   * reactiva; ritmo o jerga rehacen la sesión de hoy si aún no empezó; la hora renueva el aviso.
   */
  update(learnerId: LearnerId, patch: SettingsPatch): Promise<Result<Settings, SettingsError>>;
};

/** Cambios que alteran qué entra en la sesión del día. */
const SESSION_FIELDS: readonly (keyof Settings)[] = ['pace', 'slangEnabled'];

export const createSettingsService = (deps: {
  settings: SettingsRepository;
  content: ContentRepository;
  cards: ReviewCardRepository;
  study: Pick<StudyService, 'replanIfNotStarted'>;
  refreshReminder: (learnerId: LearnerId) => Promise<unknown>;
}): SettingsService => {
  const slangItemsSeen = async (learnerId: LearnerId) => {
    const seen = [...(await deps.cards.listSeenItemIds(learnerId))];
    const items = await Promise.all(seen.map((id) => deps.content.getItem(id)));
    return items.filter((item) => item !== null && isSlang(item)).map((item) => item!.id);
  };

  return {
    get: (learnerId) => deps.settings.get(learnerId),

    update: async (learnerId, patch) => {
      const prev = await deps.settings.get(learnerId);
      const next = parseSettings({ ...prev, ...patch });
      const keys = Object.keys(patch) as (keyof Settings)[];
      const invalid = keys.filter((key) => next[key] !== patch[key]);
      if (invalid.length > 0) return err({ kind: 'invalid', fields: invalid });
      const changed = keys.filter((key) => prev[key] !== next[key]);
      if (changed.length === 0) return ok(prev);

      await deps.settings.save(learnerId, next);
      if (changed.includes('slangEnabled')) {
        await deps.cards.setSuspended(learnerId, await slangItemsSeen(learnerId), !next.slangEnabled);
      }
      if (changed.some((key) => SESSION_FIELDS.includes(key))) await deps.study.replanIfNotStarted(learnerId);
      if (changed.includes('reminderTime')) await deps.refreshReminder(learnerId);
      return ok(next);
    },
  };
};
