import { Component, computed, effect, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import type { ReviewPreset } from '../../services/review-import';
import { reviewBlockText } from '../../services/review-search.utils';

@Component({
  selector: 'app-review-lesson-cards',
  imports: [TranslocoDirective],
  templateUrl: './review-lesson-cards.html',
})
export class ReviewLessonCards {
  readonly lessons = input.required<ReviewPreset[]>();
  readonly showSubject = input(false);
  readonly accent = input<string | null>(null);
  readonly start = output<ReviewPreset>();
  readonly page = signal(0);
  readonly pageSize = 12;
  readonly pageCount = computed(() => Math.ceil(this.lessons().length / this.pageSize));
  readonly visibleLessons = computed(() =>
    this.lessons().slice(this.page() * this.pageSize, (this.page() + 1) * this.pageSize));

  constructor() {
    effect(() => {
      this.lessons();
      this.page.set(0);
    });
  }

  preview(lesson: ReviewPreset): string {
    const text = lesson.blocks.map(reviewBlockText).join(' ');
    return text.length > 130 ? `${text.slice(0, 127)}…` : text;
  }

  changePage(delta: number): void {
    this.page.update(page => Math.max(0, Math.min(page + delta, this.pageCount() - 1)));
  }
}
