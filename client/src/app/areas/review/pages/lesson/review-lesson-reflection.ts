import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import type { ReflectionBlock } from '../../services/review-reflection';

@Component({
  selector: 'app-review-lesson-reflection',
  imports: [TranslocoDirective],
  template: `
    <section *transloco="let t" class="rounded-2xl border border-[var(--review-question-border)] bg-[var(--review-question-background)] p-5">
      <h3 class="mb-3 mt-0 text-base font-bold">{{ block().question }}</h3>
      <p class="mb-3 text-sm text-[var(--muted)]">{{ t('reviewLesson.reflectionHint') }}</p>
      <details>
        <summary class="cursor-pointer text-sm font-semibold text-[var(--purple)]">{{ t('reviewLesson.showAnswer') }}</summary>
        <p class="mb-0 text-sm leading-6">{{ block().answer }}</p>
      </details>
    </section>
  `,
})
export class ReviewLessonReflection {
  readonly block = input.required<ReflectionBlock>();
}
