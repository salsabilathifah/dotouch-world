import { QuizQuestion } from '../types/game';

/**
 * Fisher-Yates shuffle that returns a new array without mutating the source.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks a sequence of non-repeating variations for a single play session,
 * avoiding immediate repetition of the most recently played variation from `recentIds`
 * whenever alternative variations exist.
 */
export function pickSessionVariations<T extends { id: string }>(
  pool: readonly T[],
  count: number,
  recentIds: readonly string[] = []
): T[] {
  if (pool.length === 0) return [];
  const lastId = recentIds[recentIds.length - 1];

  const preferred =
    pool.length > 1 && lastId ? pool.filter((item) => item.id !== lastId) : [...pool];
  const shuffledPreferred = shuffleArray(preferred);

  const selected: T[] = [];
  for (const item of shuffledPreferred) {
    if (selected.length >= count) break;
    selected.push(item);
  }

  // If we need more items than preferred (e.g. pool has only 2 items and lastId was filtered),
  // fill the rest from remaining items without duplicating inside the same session.
  if (selected.length < count) {
    const remaining = shuffleArray(
      pool.filter((item) => !selected.some((s) => s.id === item.id))
    );
    for (const item of remaining) {
      if (selected.length >= count) break;
      selected.push(item);
    }
  }

  return selected;
}

/**
 * Returns a QuizQuestion copy with randomized answer options while preserving
 * exact `correctAnswer` integrity.
 */
export function prepareQuizQuestion(q: QuizQuestion): QuizQuestion {
  if (q.type !== 'multiple-choice' || q.options.length === 0) {
    return q;
  }
  return {
    ...q,
    options: shuffleArray(q.options),
  };
}
