const TASK_MARKERS = [
  'задача:',
  'ситуация:',
  'найдите',
  'вычислите',
  'посчитайте',
  'перестройте',
  'выпишите',
  'расставьте',
  'сколько запятых',
  'сколько ударов',
  'сколько минут',
  'сколько часов',
  'сколько градусов',
  'x²',
  'y²',
  '√',
  'sin ',
  'cos ',
  'tg ',
];

/**
 * Fixed game timer policy:
 * - 60 seconds for tasks, calculations, and practical exercises (especially in Geometry).
 * - 30 seconds for standard theory/trivia questions.
 */
export function getQuestionTimerSeconds(_packId: string, prompt: string): number {
  const lower = prompt.trim().toLowerCase();
  if (!lower) return 30;
  return TASK_MARKERS.some((marker) => lower.includes(marker)) ? 60 : 30;
}
