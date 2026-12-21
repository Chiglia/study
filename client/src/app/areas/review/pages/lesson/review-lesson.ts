import { ViewportScroller } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ReviewBlock } from '../../services/review.models';
import { ReviewStore } from '../../services/review-store';
import { ReviewSessionStore } from '../../services/review-session.store';
import { ReviewPreset } from '../../services/review-import';
import { ReviewCatalogService } from '../../services/review-catalog.service';
import { reviewSubjectIcon } from '../../services/review-subject.utils';
import { ReviewChartBar, reviewChartBars } from '../document-editor/review-document-editor.utils';
import { groupLessonSteps, lessonAnswerClass, shuffleLessonAnswers } from './review-lesson.utils';
import { ReviewLessonReflection } from './review-lesson-reflection';
import { FillBlankState, ReviewLessonFillBlank } from './review-lesson-fill-blank';
import { ReviewLessonHtmlExamples } from './review-lesson-html-examples';
import { QuizStore } from '../../../test/services/quiz-store';
import { parseCatalog } from '../../../test/services/test-catalog';

@Component({
  selector: 'app-review-lesson',
  imports: [RouterLink, TranslocoDirective, ReviewLessonReflection, ReviewLessonFillBlank, ReviewLessonHtmlExamples],
  templateUrl: './review-lesson.html',
})
export class ReviewLesson {
  readonly store = inject(ReviewStore);
  private readonly sessionStore = inject(ReviewSessionStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly viewport = inject(ViewportScroller);
  private readonly transloco = inject(TranslocoService);
  private readonly catalog = inject(ReviewCatalogService);
  private readonly quizStore = inject(QuizStore);
  readonly subjectIcon = reviewSubjectIcon;
  readonly lesson = signal<ReviewPreset | null>(null);
  readonly notFound = signal(false);
  readonly error = signal('');
  readonly completed = signal(false);
  readonly launchingTest = signal(false);
  readonly steps = computed(() => {
    const lesson = this.lesson();
    return lesson ? groupLessonSteps(lesson.title, lesson.blocks) : [];
  });
  readonly stepIndex = signal(0);
  readonly currentStep = computed(() => this.steps()[this.stepIndex()] ?? null);
  readonly selectedAnswers = signal<Record<number, number>>({});
  readonly checkedAnswers = signal<Record<number, number>>({});
  readonly fillBlank = new FillBlankState();
  readonly canAdvance = computed(() => {
    const step = this.currentStep();
    return !!step && step.blocks.every(item => item.block.type === 'exercise'
      ? this.checkedAnswers()[item.index] === item.block.correctIndex
      : item.block.type !== 'fill-blank' || this.fillBlank.checked()[item.index] === true);
  });
  readonly stepProgress = computed(() => this.steps().length
    ? Math.round((this.stepIndex() + 1) / this.steps().length * 100) : 0);
  readonly atLastStep = computed(() => this.stepIndex() === this.steps().length - 1);
  private lessonRequest = 0;
  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.setStepFromQuery(params.get('step'));
    });
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const id = params.get('id');
      if (id) void this.loadLesson(id);
      else {
        this.lessonRequest++;
        this.lesson.set(null);
        this.notFound.set(true);
      }
    });
    this.transloco.langChanges$.pipe(takeUntilDestroyed()).subscribe(() => {
      const id = this.route.snapshot.paramMap.get('id');
      const lesson = id ? this.catalog.find(id) : null;
      if (!lesson) return;
      this.lesson.set(shuffleLessonAnswers(lesson));
      this.selectedAnswers.set({});
      this.checkedAnswers.set({});
      this.fillBlank.reset();
    });
  }
  private async loadLesson(id: string): Promise<void> {
    const request = ++this.lessonRequest;
    if (this.lesson() && this.lesson()?.id !== id) this.viewport.scrollToPosition([0, 0]);
    this.lesson.set(null);
    this.notFound.set(false);
    this.error.set('');
    this.completed.set(false);
    this.selectedAnswers.set({});
    this.checkedAnswers.set({});
    this.fillBlank.reset();
    await this.catalog.load();
    if (request !== this.lessonRequest || this.route.snapshot.paramMap.get('id') !== id) return;
    const lesson = this.catalog.find(id);
    if (lesson) {
      if (!this.sessionStore.start(id)) {
        this.error.set(this.transloco.translate(this.sessionStore.error()));
      }
      this.lesson.set(shuffleLessonAnswers(lesson));
      this.setStepFromQuery(this.route.snapshot.queryParamMap.get('step'));
    } else this.notFound.set(true);
  }
  private setStepFromQuery(value: string | null): void {
    const lessonId = this.lesson()?.id;
    if (this.completed()) {
      this.completed.set(false);
      if (lessonId && !this.sessionStore.start(lessonId)) this.error.set(this.transloco.translate(this.sessionStore.error()));
    }
    const requested = Number(value);
    const session = this.sessionStore.activeSession();
    const savedStep = value === null && session?.lessonId === lessonId ? session?.stepIndex ?? 0 : 0;
    const index = value === null ? savedStep : Number.isInteger(requested) && requested > 0 ? requested - 1 : 0;
    const lastIndex = this.steps().length - 1;
    const nextIndex = lastIndex < 0 ? index : Math.min(index, lastIndex);
    if (lessonId && this.stepIndex() !== nextIndex) this.viewport.scrollToPosition([0, 0]);
    this.stepIndex.set(nextIndex);
    if (lessonId && !this.sessionStore.updateStep(lessonId, this.stepIndex())) {
      this.error.set(this.transloco.translate(this.sessionStore.error()));
    }
  }
  private navigateToStep(index: number): void {
    if (this.stepIndex() !== index) this.viewport.scrollToPosition([0, 0]);
    this.stepIndex.set(index);
    const lessonId = this.lesson()?.id;
    if (lessonId && !this.sessionStore.updateStep(lessonId, index)) {
      this.error.set(this.transloco.translate(this.sessionStore.error()));
    }
    void this.router.navigate([], {
      relativeTo: this.route, queryParams: { step: index + 1 }, replaceUrl: true,
    });
  }
  markStudied(): void {
    const id = this.lesson()?.id;
    if (!id) return;
    if (!this.sessionStore.complete(id)) {
      this.error.set(this.transloco.translate(this.sessionStore.error() || 'reviewLesson.saveError'));
      return;
    }
    this.error.set('');
    this.completed.set(true);
    this.viewport.scrollToPosition([0, 0]);
  }

  async startTopicTest(): Promise<void> {
    const lesson = this.lesson();
    if (!lesson?.testId || !this.completed() || this.launchingTest()) return;
    this.launchingTest.set(true);
    this.error.set('');
    try {
      const response = await fetch(new URL('test-catalog.json', document.baseURI));
      if (!response.ok) throw new Error('Quiz catalog request failed');
      const test = parseCatalog(await response.json()).find(item => item.id === lesson.testId);
      if (!test) throw new Error(`Missing quiz for lesson ${lesson.id}`);
      if (!this.quizStore.startCatalogTest(test)) {
        this.error.set(this.quizStore.error() || this.transloco.translate('reviewLesson.testStartError'));
        return;
      }
      const testId = this.quizStore.active()?.id;
      if (!testId) throw new Error(`Quiz collection not selected for lesson ${lesson.id}`);
      await this.router.navigate(['/test', testId, 'play'], { queryParams: { lesson: lesson.id } });
    } catch (error) {
      console.error('QuizFlow: avvio test della lezione non riuscito', error);
      this.error.set(this.transloco.translate('reviewLesson.testStartError'));
    } finally {
      this.launchingTest.set(false);
    }
  }
  selectAnswer(blockIndex: number, optionIndex: number): void {
    const block = this.lesson()?.blocks[blockIndex];
    if (block?.type === 'exercise' && this.isAnswerCorrect(blockIndex, block.correctIndex)) return;
    this.selectedAnswers.update(answers => ({ ...answers, [blockIndex]: optionIndex }));
    this.checkedAnswers.update(answers => {
      const updated = { ...answers };
      delete updated[blockIndex];
      return updated;
    });
  }
  checkAnswer(blockIndex: number): void {
    const answer = this.selectedAnswers()[blockIndex];
    if (answer !== undefined) this.checkedAnswers.update(answers => ({ ...answers, [blockIndex]: answer }));
  }

  isAnswerCorrect(blockIndex: number, correctIndex: number): boolean {
    return this.checkedAnswers()[blockIndex] === correctIndex;
  }
  answerClass(blockIndex: number, optionIndex: number, correctIndex: number): string {
    return lessonAnswerClass(this.selectedAnswers()[blockIndex] === optionIndex, this.checkedAnswers()[blockIndex], correctIndex);
  }
  previousStep(): void {
    this.navigateToStep(Math.max(0, this.stepIndex() - 1));
  }

  nextStep(): void {
    if (!this.canAdvance()) return;
    if (this.atLastStep()) this.markStudied();
    else this.navigateToStep(this.stepIndex() + 1);
  }
  chartBars = (block: Extract<ReviewBlock, { type: 'chart' }>): ReviewChartBar[] =>
    reviewChartBars(block);
}
