import type { ReviewPreset } from './review-import.ts';
import type { ReviewBlock } from './review.models.ts';

export interface LessonSearchEntry {
  lesson: ReviewPreset;
  heading: string;
  text: string;
}

export function reviewBlockText(block: ReviewBlock): string {
  switch (block.type) {
    case 'paragraph':
    case 'heading':
      return block.text;
    case 'image':
      return block.alt;
    case 'mindmap':
      return `${block.central} ${block.concepts.join(' ')}`;
    case 'chart':
      return `${block.title} ${block.points.map(point => point.label).join(' ')}`;
    case 'exercise':
      return `${block.question} ${block.options.join(' ')}`;
    case 'reflection':
      return `${block.question} ${block.answer}`;
    case 'fill-blank':
      return `${block.question} ${block.before} ${block.after}`;
    case 'html-examples':
      return block.examples.map(example => `${example.tag} ${example.text} ${example.detail ?? ''} ${example.note}`).join(' ');
  }
}

export function normalizeReviewSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
}

export function indexReviewLessons(lessons: ReviewPreset[]): LessonSearchEntry[] {
  return lessons.map(lesson => {
    const heading = normalizeReviewSearch(`${lesson.subject} ${lesson.topic} ${lesson.title}`);
    return {
      lesson, heading,
      text: normalizeReviewSearch([
        heading,
        ...lesson.blocks.filter(block => block.type !== 'exercise' && block.type !== 'reflection' && block.type !== 'fill-blank')
          .map(reviewBlockText),
      ].join(' ')),
    };
  });
}

export function findReviewLessons(index: LessonSearchEntry[], query: string, subject?: string | null): ReviewPreset[] {
  const terms = normalizeReviewSearch(query).split(/\s+/).filter(Boolean);
  return index.filter(({ lesson, text }) =>
    (!subject || lesson.subject === subject) && terms.every(term => text.includes(term)))
    .sort((a, b) => Number(terms.every(term => b.heading.includes(term)))
      - Number(terms.every(term => a.heading.includes(term))))
    .map(({ lesson }) => lesson);
}

export function findSubjectLessons(index: LessonSearchEntry[], subjectId: string | null, query: string): ReviewPreset[] {
  return findReviewLessons(index.filter(({ lesson }) => lesson.subjectId === subjectId), query);
}
