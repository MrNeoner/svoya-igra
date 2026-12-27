import type { GamePack, SpecialAssignments, SpecialType } from '../types/game';

const RANDOM_TYPES: SpecialType[] = ['cat', 'auction', 'blitz', 'lucky', 'risk'];

/**
 * Случайный бонус для «Счастливого билета»: от 100 до 300 с шагом 50.
 */
export function rollLuckyBonus(random: () => number = Math.random): number {
  const step = Math.floor(Math.max(0, Math.min(0.999999, random())) * 5); // 0..4
  return (step + 2) * 50; // 100, 150, 200, 250, 300
}

/**
 * В каждом раунде случайно расставляет спецсобытия по разным категориям:
 * - «Кот в мешке» (cat) и «Аукцион» (auction) — всегда.
 * - «Блиц» (blitz) — если в раунде есть категории с blitzQuestions.
 * - «Счастливый билет» (lucky) — на полноценном поле (>= 4 категорий).
 * - «Риск 50/50» (risk) — если есть обычные вопросы с вариантами ответа (options).
 */
export function rollSpecials(pack: GamePack, random: () => number = Math.random): SpecialAssignments {
  const result: SpecialAssignments = {};

  for (const round of pack.rounds) {
    const all = round.categories.flatMap((category, categoryIndex) =>
      category.questions.map((question) => ({ question, category, categoryIndex })),
    );
    const usedCategories = new Set<number>();

    for (const type of RANDOM_TYPES) {
      if (all.some(({ question }) => question.type === type)) continue;
      if (type === 'lucky' && round.categories.length < 4) continue;

      const free = all.filter(({ question, category }) => {
        if (question.type !== 'normal' || result[question.id]) return false;
        if (type === 'blitz') {
          return Boolean(category.blitzQuestions && category.blitzQuestions.length > 0);
        }
        if (type === 'risk') {
          return Boolean(question.options && question.options.length >= 2);
        }
        return true;
      });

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
