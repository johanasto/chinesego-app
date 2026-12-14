// Lo que muestran la pantalla Progreso y el fin de sesión (RF-10, RF-14, RF-15, RF-19).
// Todo informativo: sin XP, sin rachas que se pierden.
import type { ContentRepository, Level, Unit } from '../../curriculum';
import type { SettingsRepository } from '../../learner-pace';
import type { ClockPort } from '../../platform';
import type { Instant, ItemId, LearnerId, LocalDate } from '../../../shared';
import { evaluateSeal, visualProgress, type Seal } from '../domain/seals';
import { consistency, heatmap, type Consistency, type HeatCell } from '../domain/weeks';
import type { ProgressRepository } from '../ports/progressRepository';

const HEATMAP_WEEKS = 53;
/** Desde el principio: la constancia y los minutos hablados suman todo el historial. */
const SINCE_ALWAYS = '0000-01-01' as LocalDate;
const LEVELS: readonly Level[] = [1, 2, 3, 4];

export type SealView = { readonly unit: Unit; readonly seal: Seal; readonly visual: number };

export type ProgressOverview = {
  /** RF-10: ítems recordados en un repaso posterior, por nivel (solo niveles con contenido). */
  readonly recognizedByLevel: readonly { level: Level; recognized: number; total: number }[];
  readonly spokenMinutes: number;
  /** Chunks recordados: frases que dirías en la calle. */
  readonly streetPhrases: number;
  /** RF-19: con "ocultar constancia y sellos" no se calcula nada de esto. */
  readonly gamification: {
    readonly minDaysPerWeek: number;
    readonly consistency: Consistency;
    readonly heatmap: HeatCell[][];
    /** Sellos de 北京 (HSK 1) en orden; el primero a medio estampar en lo visual. */
    readonly seals: readonly SealView[];
  } | null;
};

export type ProgressServiceDeps = {
  readonly clock: ClockPort;
  readonly content: ContentRepository;
  readonly progress: ProgressRepository;
  readonly settings: SettingsRepository;
};

export type ProgressService = {
  overview(learnerId: LearnerId): Promise<ProgressOverview>;
  /** Sellos estampados desde `since` (para celebrarlos al terminar la sesión). Vacío si están ocultos. */
  stampedSince(learnerId: LearnerId, since: Instant): Promise<readonly SealView[]>;
};

export const createProgressService = (deps: ProgressServiceDeps): ProgressService => {
  const sealViews = async (learnerId: LearnerId): Promise<SealView[]> => {
    const [units, saved, items] = await Promise.all([
      deps.content.listUnits(1),
      deps.progress.getSeals(learnerId),
      deps.progress.itemProgress(learnerId),
    ]);
    return units.map((unit, i) => {
      const seal = saved.find((s) => s.unitId === unit.id) ?? evaluateSeal(null, unit, items, deps.clock.now());
      return { unit, seal, visual: visualProgress(seal, i === 0) };
    });
  };

  return {
    overview: async (learnerId) => {
      const today = deps.clock.today();
      const [prefs, items, days, ...levelItems] = await Promise.all([
        deps.settings.get(learnerId),
        deps.progress.itemProgress(learnerId),
        deps.progress.listDays(learnerId, SINCE_ALWAYS, today),
        ...LEVELS.map((level) => deps.content.listItems(level)),
      ]);
      const recalled = (id: ItemId) => items.get(id)?.recalled === true;
      const recognizedByLevel = LEVELS.map((level, i) => {
        const list = levelItems[i] ?? [];
        return { level, total: list.length, recognized: list.filter((item) => recalled(item.id)).length };
      }).filter((l) => l.total > 0);
      const streetPhrases = levelItems.flat().filter((item) => item.kind === 'chunk' && recalled(item.id)).length;
      const spokenMinutes = Math.round(days.reduce((sum, d) => sum + d.spokenSeconds, 0) / 60);
      const gamification = prefs.hideGamification
        ? null
        : {
            minDaysPerWeek: prefs.minDaysPerWeek,
            consistency: consistency(days, today, prefs.minDaysPerWeek),
            heatmap: heatmap(days, today, HEATMAP_WEEKS),
            seals: await sealViews(learnerId),
          };
      return { recognizedByLevel, spokenMinutes, streetPhrases, gamification };
    },

    stampedSince: async (learnerId, since) => {
      if ((await deps.settings.get(learnerId)).hideGamification) return [];
      return (await sealViews(learnerId)).filter((v) => v.seal.status === 'stamped' && (v.seal.stampedAt ?? 0) >= since);
    },
  };
};
