import type { ReviewPreset } from '../../../review/services/review-import';

export function linkedLessonId(
  catalogId: string | undefined,
  lessons: readonly ReviewPreset[],
  sourceLessonId: string | null,
): string | null {
  if (!catalogId) return null;
  const matches = lessons.filter(lesson => lesson.testId === catalogId);
  return matches.find(lesson => lesson.id === sourceLessonId)?.id
    ?? (matches.length === 1 ? matches[0].id : null);
}
