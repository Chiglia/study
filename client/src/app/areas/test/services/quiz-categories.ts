import type { ReviewPreset } from '../../review/services/review-import.ts';
import type { QuizLibrary } from './quiz.models.ts';

export const GENERAL_CATEGORY = 'Generale';

export function reviewCategories(lessons: readonly ReviewPreset[]): { value: string; label: string }[] {
  const subjects = new Map(lessons.map(lesson => [lesson.subjectId, lesson.subject]));
  return [...subjects].map(([value, label]) => ({ value, label }));
}

export function categoryName(category: string, lessons: readonly ReviewPreset[], general: string): string {
  return reviewCategories(lessons).find(item => item.value === category)?.label ?? general;
}

export function normalizeCategories(library: QuizLibrary, lessons: readonly ReviewPreset[]): QuizLibrary {
  const subjects = reviewCategories(lessons);
  const subjectIds = new Set(subjects.map(subject => subject.value));
  const subjectNames = new Map<string, Set<string>>();
  const testSubjects = new Map<string, Set<string>>();
  for (const lesson of lessons) {
    const name = lesson.subject.toLocaleLowerCase();
    const named = subjectNames.get(name) ?? new Set<string>();
    named.add(lesson.subjectId);
    subjectNames.set(name, named);
    if (lesson.testId) {
      const linked = testSubjects.get(lesson.testId) ?? new Set<string>();
      linked.add(lesson.subjectId);
      testSubjects.set(lesson.testId, linked);
    }
  }
  const normalize = (category: string, catalogId?: string): string => {
    if (subjectIds.has(category)) return category;
    if (category === GENERAL_CATEGORY) return GENERAL_CATEGORY;
    const named = subjectNames.get(category.toLocaleLowerCase());
    if (named?.size === 1) return [...named][0];
    const linked = catalogId ? testSubjects.get(catalogId) : undefined;
    return linked?.size === 1 ? [...linked][0] : GENERAL_CATEGORY;
  };
  let changed = false;
  const collections = library.collections.map(collection => {
    const questions = (items: typeof collection.questions) => items.map(question => {
      const category = normalize(question.category, collection.catalogId);
      if (category === question.category) return question;
      changed = true;
      return { ...question, category };
    });
    const updated = questions(collection.questions);
    const sessionQuestions = collection.session ? questions(collection.session.questions) : null;
    return {
      ...collection, questions: updated,
      session: collection.session && sessionQuestions
        ? { ...collection.session, questions: sessionQuestions } : null,
    };
  });
  return changed ? { ...library, collections } : library;
}
