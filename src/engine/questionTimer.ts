const GEOMETRY_PACK_ID = 'geometry-9-q2';

const GEOMETRY_TASK_MARKERS = [
  'задача:',
  'найдите',
  'вычислите',
  'x²',
  'y²',
  '√',
];

/**
 * Fixed game timer policy:
 * - 60 seconds ONLY for Geometry calculation tasks.
 * - 30 seconds for all other questions in every subject (including Geometry theory).
 */
export function getQuestionTimerSeconds(packId: string, prompt: string): number {
  if (packId !== GEOMETRY_PACK_ID) return 30;
  const lower = prompt.trim().toLowerCase();
  if (!lower) return 30;
  return GEOMETRY_TASK_MARKERS.some((marker) => lower.includes(marker)) ? 60 : 30;
}
