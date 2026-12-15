// Consulta de la ficha (US2): el ítem + si se muestra su pinyin + la velocidad del audio.
// Junta contenido, tarjeta de repaso y ajustes, por eso vive en learner-pace.
import { pinyinVisibility, type ContentRepository, type Item } from '../../curriculum';
import type { ReviewCardRepository } from '../../review';
import type { ItemId, LearnerId } from '../../../shared';
import type { SettingsRepository } from '../ports/repositories';

export type ItemDetail = { readonly item: Item; readonly showPinyin: boolean; readonly audioRate: number; readonly voice: string | null };

export type ItemQuery = { detail(learnerId: LearnerId, itemId: ItemId): Promise<ItemDetail | null> };

export const createItemQuery = (deps: {
  content: ContentRepository;
  cards: ReviewCardRepository;
  settings: SettingsRepository;
}): ItemQuery => ({
  detail: async (learnerId, itemId) => {
    const item = await deps.content.getItem(itemId);
    if (!item) return null;
    const [prefs, card] = await Promise.all([deps.settings.get(learnerId), deps.cards.get(learnerId, itemId)]);
    return { item, showPinyin: pinyinVisibility(prefs.pinyinMode, card?.successCount ?? 0), audioRate: prefs.audioRate, voice: prefs.voice };
  },
});
