import type { ReviewBlock } from '../../services/review.models';
import type { ReviewPreset } from '../../services/review-import';
import { shuffle } from '../../../../services/array.utils.ts';

export interface IndexedLessonBlock {
  index: number;
  block: Exclude<ReviewBlock, { type: 'heading' }>;
}

export interface ReviewLessonStep {
  title: string;
  blocks: IndexedLessonBlock[];
}

export function lessonAnswerClass(selected: boolean, checked: number | undefined, correctIndex: number): string {
  if (!selected) return 'border-[var(--border)] bg-[var(--review-surface)] hover:border-[#bca3df]';
  if (checked === undefined) return 'border-[var(--purple)] bg-[var(--review-selected-background)]';
  return checked === correctIndex
    ? 'border-[var(--review-correct-border)] bg-[var(--review-correct-background)]'
    : 'border-[var(--review-wrong-border)] bg-[var(--review-wrong-background)]';
}

export function groupLessonSteps(title: string, blocks: ReviewBlock[]): ReviewLessonStep[] {
  const steps: ReviewLessonStep[] = [];
  for (const [index, block] of blocks.entries()) {
    if (block.type === 'heading') {
      steps.push({ title: block.text.replace(/^\s*\d+\.\s+/, ''), blocks: [] });
    } else {
      if (!steps.length) steps.push({ title, blocks: [] });
      steps[steps.length - 1].blocks.push({ index, block });
    }
  }
  return steps.length ? steps : [{ title, blocks: [] }];
}

export function shuffleLessonAnswers(lesson: ReviewPreset, random: () => number = Math.random): ReviewPreset {
  return {
    ...lesson,
    blocks: lesson.blocks.map(block => {
      if (block.type !== 'exercise') return block;
      const order = shuffle(block.options.map((_, index) => index), random);
      return {
        ...block,
        options: order.map(index => block.options[index]),
        correctIndex: order.indexOf(block.correctIndex),
      };
    }),
  };
}
