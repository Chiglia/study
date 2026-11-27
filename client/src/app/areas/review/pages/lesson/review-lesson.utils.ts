import type { ReviewBlock } from '../../services/review.models';

export interface IndexedLessonBlock {
  index: number;
  block: Exclude<ReviewBlock, { type: 'heading' }>;
}

export interface ReviewLessonStep {
  title: string;
  blocks: IndexedLessonBlock[];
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
