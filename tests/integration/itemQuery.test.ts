// Ficha (US2): el pinyin se desvanece tras 3 aciertos reales con el ítem.
import pack from '../../content/packs/dev/pack.json';
import { loadJsonContentRepository } from '../../src/modules/curriculum/adapters/jsonContentRepository';
import { createInMemorySettingsRepository } from '../../src/modules/learner-pace/adapters/inMemoryLearnerPaceRepositories';
import { createItemQuery } from '../../src/modules/learner-pace';
import { createInMemoryReviewCardRepository } from '../../src/modules/review/adapters/inMemoryReviewCardRepository';
import { createScheduler } from '../../src/modules/review';
import { asInstant, asItemId, asLearnerId, asSessionId, isOk } from '../../src/shared';

const L = asLearnerId('l1');
const ITEM = asItemId('c001');

const setup = async (mode: 'siempre' | 'desvanecido' | 'nunca', successes: number) => {
  const content = loadJsonContentRepository(pack as never);
  const scheduler = createScheduler(0.9);
  if (!isOk(content) || !isOk(scheduler)) throw new Error('setup');
  const cards = createInMemoryReviewCardRepository();
  let card = scheduler.value.newCard(L, ITEM, asInstant(0));
  for (let i = 0; i < successes; i++) {
    card = scheduler.value.next(card, asInstant(Math.max(card.due, i)), 'good');
    await cards.saveAnswer(card, {
      id: `log${i}`, learnerId: L, itemId: ITEM, exerciseType: 'hanzi_to_reading', rating: 'good',
      reviewedAt: card.lastReview ?? asInstant(0), elapsedMs: 1, sessionId: asSessionId('s'),
    });
  }
  return createItemQuery({ content: content.value, cards, settings: createInMemorySettingsRepository({ pinyinMode: mode, audioRate: 0.75 }) });
};

describe('ItemQuery', () => {
  it.each([
    ['desvanecido', 2, true],
    ['desvanecido', 3, false],
    ['siempre', 5, true],
    ['nunca', 0, false],
  ] as const)('modo %s con %d aciertos → pinyin visible: %p', async (mode, n, visible) => {
    const detail = await (await setup(mode, n)).detail(L, ITEM);
    expect(detail?.showPinyin).toBe(visible);
    expect(detail?.audioRate).toBe(0.75);
    expect(detail?.item.hanzi).toBe('没事儿');
  });

  it('un ítem que no existe devuelve null', async () => {
    expect(await (await setup('siempre', 0)).detail(L, asItemId('w9999'))).toBeNull();
  });
});
