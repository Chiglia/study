import { Component, input, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { FillBlankBlock, matchesFillBlank } from '../../services/review-fill-blank';

export class FillBlankState {
  readonly values = signal<Record<number, string | undefined>>({});
  readonly checked = signal<Record<number, boolean | undefined>>({});

  reset(): void {
    this.values.set({});
    this.checked.set({});
  }

  update(index: number, value: string): void {
    if (this.checked()[index] === true) return;
    this.values.update(values => ({ ...values, [index]: value }));
    this.checked.update(checked => {
      const next = { ...checked };
      delete next[index];
      return next;
    });
  }

  check(index: number, block: FillBlankBlock): void {
    this.checked.update(checked => ({
      ...checked, [index]: matchesFillBlank(this.values()[index] ?? '', block.answers),
    }));
  }
}

@Component({
  selector: 'app-review-lesson-fill-blank',
  imports: [TranslocoDirective],
  template: `
    <section *transloco="let t" class="rounded-2xl border border-[var(--review-question-border)] bg-[var(--review-question-background)] p-5"
      [attr.aria-labelledby]="'fill-question-' + index()">
      <span class="text-[10px] font-bold uppercase tracking-[1.2px] text-[var(--purple)]">{{ t('reviewLesson.fillLabel') }}</span>
      <h3 [id]="'fill-question-' + index()" class="mb-4 mt-2 text-base font-bold">{{ block().question }}</h3>
      <div class="flex flex-wrap items-center gap-1 rounded-xl bg-[var(--review-surface)] p-4 font-mono text-sm">
        <span class="whitespace-pre-wrap">{{ block().before }}</span>
        <input class="min-h-10 w-32 rounded-lg border border-[var(--border)] bg-[var(--review-surface)] px-2 text-[var(--ink)]"
          [attr.aria-label]="t('reviewLesson.missingWord')" [value]="state().values()[index()] ?? ''"
          [disabled]="state().checked()[index()] === true" maxlength="100" autocomplete="off" spellcheck="false"
          (input)="update($event)" (keydown.enter)="check()">
        <span class="whitespace-pre-wrap">{{ block().after }}</span>
      </div>
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" class="rounded-lg bg-[var(--purple)] px-4 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          [disabled]="!state().values()[index()]?.trim() || state().checked()[index()] !== undefined" (click)="check()">
          {{ t('reviewLesson.checkAnswer') }}
        </button>
        @if (state().checked()[index()] === true) {
          <p class="m-0 text-sm font-medium text-[var(--review-correct-color)]" role="status">{{ t('reviewLesson.correctAnswer') }} {{ block().explanation }}</p>
        } @else if (state().checked()[index()] === false) {
          <p class="m-0 text-sm font-medium text-[var(--review-wrong-color)]" role="alert">{{ t('reviewLesson.fillWrong') }}</p>
        }
      </div>
    </section>
  `,
})
export class ReviewLessonFillBlank {
  readonly block = input.required<FillBlankBlock>();
  readonly index = input.required<number>();
  readonly state = input.required<FillBlankState>();

  update(event: Event): void {
    this.state().update(this.index(), (event.target as HTMLInputElement).value);
  }

  check(): void {
    if (this.state().values()[this.index()]?.trim() && this.state().checked()[this.index()] === undefined) {
      this.state().check(this.index(), this.block());
    }
  }
}
