import type { GamePack, SpecialAssignments, SpecialType } from '../types/game';

const RANDOM_TYPES: SpecialType[] = ['cat', 'auction'];

/**
 * В каждом раунде случайно выбирает одного «Кота в мешке» и один «Аукцион».
 * Участвуют только обычные вопросы, по возможности из разных тем.
 * Если тип уже задан в раунде вручную, второй такой же не добавляется.
 */
export function rollSpecials(pack: GamePack, random: () => number = Math.random): SpecialAssignments {
  const result: SpecialAssignments = {};

  for (const round of pack.rounds) {
    const all = round.categories.flatMap((category, categoryIndex) =>
      category.questions.map((question) => ({ question, categoryIndex })),
    );
    const usedCategories = new Set<number>();

    for (const type of RANDOM_TYPES) {
      if (all.some(({ question }) => question.type === type)) continue;

      const free = all.filter(({ question }) => question.type === 'normal' && !result[question.id]);
      const fromOtherCategories = free.filter((item) => !usedCategories.has(item.categoryIndex));
      const pool = fromOtherCategories.length > 0 ? fromOtherCategories : free;
      if (pool.length === 0) continue;

      const pick = pool[Math.floor(random() * pool.length)];
      result[pick.question.id] = type;
      usedCategories.add(pick.categoryIndex);
    }
  }

  return result;
}
