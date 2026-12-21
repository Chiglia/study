import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { ProgressBarModule } from 'primeng/progressbar';
import { QuizStore } from '../../services/quiz-store';
import { pageSize } from '../../services/quiz-state';
import { ReviewCatalogService } from '../../../review/services/review-catalog.service';
import { reviewSubjectIcon } from '../../../review/services/review-subject.utils';
import { categoryName } from '../../services/quiz-categories';
import { linkedLessonId } from './quiz-review.utils';

@Component({
  selector: 'app-quiz',
  imports: [
    RouterLink,
    DatePipe,
    TranslocoDirective,
    ButtonModule,
    CardModule,
    MessageModule,
    ProgressBarModule,
  ],
  templateUrl: './quiz.html',
  styleUrls: ['./quiz.css', './quiz-result.css'],
})
export class Quiz {
  readonly store = inject(QuizStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  private readonly reviewCatalog = inject(ReviewCatalogService);
  private readonly wrongFeedbackIndexes = new Map<string, number>();
  private readonly wrongFeedbackCount = 6;
  private readonly resultMessageIndexes = new Map<string, number>();
  readonly subjectIcon = reviewSubjectIcon;
  subjectName(category: string): string {
    return categoryName(category, this.reviewCatalog.lessons(), this.transloco.translate('categories.Generale'));
  }
  readonly visibleQuestions = computed(() => {
    const session = this.store.session();
    if (!session) return [];
    return session.queue.slice(0, pageSize(session))
      .map(id => session.questions.find(question => question.id === id))
      .filter(question => question !== undefined);
  });
  readonly reviewEnd = signal<number | null>(null);
  readonly reviewableQuestions = computed(() => {
    const session = this.store.session();
    const currentIds = new Set(this.visibleQuestions().map(question => question.id));
    if (!session) return [];
    return Object.keys(session.answers)
      .filter(id => !currentIds.has(id))
      .map(id => session.questions.find(question => question.id === id))
      .filter(question => question !== undefined);
  });
  readonly reviewing = computed(() => this.reviewEnd() !== null);
  readonly reviewedQuestions = computed(() => {
    const session = this.store.session();
    const end = this.reviewEnd();
    if (!session || end === null) return [];
    return this.reviewableQuestions().slice(Math.max(0, end - pageSize(session)), end);
  });
  readonly displayedQuestions = computed(() => {
    return this.reviewing() ? this.reviewedQuestions() : this.visibleQuestions();
  });
  readonly canReviewEarlier = computed(() => {
    const session = this.store.session();
    return session !== null && (this.reviewEnd() ?? 0) > pageSize(session);
  });
  readonly pageComplete = computed(() => {
    const session = this.store.session();
    return !!session && session.queue.every(id => Object.hasOwn(session.answers, id));
  });
  reviewPrevious(): void {
    const count = this.reviewableQuestions().length;
    if (count) this.reviewEnd.set(count);
  }
  reviewEarlier(): void {
    const session = this.store.session();
    const end = this.reviewEnd();
    if (session && end !== null) {
      this.reviewEnd.set(Math.max(pageSize(session), end - pageSize(session)));
    }
  }
  leaveReview(): void {
    this.reviewEnd.set(null);
  }
  cancelSession(): void {
    const testId = this.store.active()?.id;
    if (testId && this.store.cancelSession()) {
      void this.router.navigate(['/test', testId]);
    }
  }
  next(): void {
    this.leaveReview();
    this.store.next();
  }
  selected(id: string): number | null {
    const answers = this.store.session()?.answers;
    return answers && Object.hasOwn(answers, id) ? answers[id] : null;
  }
  readonly answered = computed(() => Object.keys(this.store.session()?.answers ?? {}).length);
  readonly progress = computed(() => {
    const total = this.store.session()?.questions.length ?? 0;
    return total ? Math.round(this.answered() / total * 100) : 0;
  });
  readonly result = computed(() => this.store.results().at(-1));
  readonly score = computed(() => {
    const result = this.result();
    return result ? Math.round(result.correct / result.total * 100) : 0;
  });
  readonly resultRange = computed<'low' | 'medium' | 'high'>(() => {
    const score = this.score();
    if (score < 40) return 'low';
    if (score < 80) return 'medium';
    return 'high';
  });
  readonly celebrationParticles = Array.from({ length: 60 }, (_, index) => index);
  readonly reviewLoading = signal(false);
  readonly reviewLookupError = signal(false);
  async returnToReview(): Promise<void> {
    if (this.reviewLoading()) return;
    this.reviewLoading.set(true);
    this.reviewLookupError.set(false);
    try {
      const catalogId = this.store.active()?.catalogId;
      if (catalogId) {
        await this.reviewCatalog.load();
        if (this.reviewCatalog.error()) {
          this.reviewLookupError.set(true);
          return;
        }
      }
      const lessonId = linkedLessonId(
        catalogId, this.reviewCatalog.lessons(), this.route.snapshot.queryParamMap.get('lesson'),
      );
      await this.router.navigate(lessonId ? ['/review', 'lesson', lessonId] : ['/review']);
    } catch (error) {
      console.error('QuizFlow: ritorno al ripasso non riuscito', error);
      this.reviewLookupError.set(true);
    } finally {
      this.reviewLoading.set(false);
    }
  }
  wrongFeedback(questionId: string): string {
    let index = this.wrongFeedbackIndexes.get(questionId);
    if (index === undefined) {
      index = Math.floor(Math.random() * this.wrongFeedbackCount);
      this.wrongFeedbackIndexes.set(questionId, index);
    }
    return this.transloco.translate(`quiz.wrongMessage${index}`);
  }
  completedTitle(): string {
    const score = this.score();
    const range = score < 40 ? '0'
      : score < 60 ? '40'
      : score < 80 ? '60'
      : score < 95 ? '80'
      : '95';
    let index = this.resultMessageIndexes.get(range);
    if (index === undefined) {
      index = Math.floor(Math.random() * 3);
      this.resultMessageIndexes.set(range, index);
    }
    return this.transloco.translate(`quiz.completedTitle${range}_${index}`);
  }

}
