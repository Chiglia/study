import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Question } from '../../services/quiz.models';
import { QuizStore } from '../../services/quiz-store';
import { ReviewCatalogService } from '../../../review/services/review-catalog.service';
import { categoryName, GENERAL_CATEGORY, reviewCategories } from '../../services/quiz-categories';
import { ModalFocus } from '../../../../services/modal-focus';
import { QuestionEditor } from './question-editor';
import { TestSelector } from '../../../../components/test-selector/test-selector';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-home',
  imports: [
    FormsModule,
    QuestionEditor,
    ModalFocus,
    TestSelector,
    TranslocoDirective,
    ButtonModule,
    CardModule,
    InputTextModule,
    SelectModule,
    TagModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly store = inject(QuizStore);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly reviewCatalog = inject(ReviewCatalogService);
  private readonly activeLang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });
  readonly categoryOptions = computed(() => {
    this.activeLang();
    return [{ value: GENERAL_CATEGORY, label: this.transloco.translate('categories.Generale') },
      ...reviewCategories(this.reviewCatalog.lessons())];
  });
  categoryLabel(category: string): string {
    return categoryName(category, this.reviewCatalog.lessons(), this.transloco.translate('categories.Generale'));
  }
  readonly search = signal('');
  readonly category = signal('');
  readonly randomizeQuestions = signal(true);
  readonly randomizeAnswers = signal(false);
  readonly questionsPerPage = signal<number | 'all'>(1);
  readonly pageSizes = [1, 3, 5, 10];
  readonly currentPageSize = computed(() => {
    const session = this.store.session();
    return session ? session.questionsPerPage ?? 1 : this.questionsPerPage();
  });
  readonly legacyPageSize = computed(() => {
    const size = this.store.session()?.questionsPerPage;
    return typeof size === 'number' && !this.pageSizes.includes(size) ? size : null;
  });
  readonly editorOpen = signal(false);
  readonly editing = signal<Question | null>(null);
  readonly deleting = signal<Question | null>(null);
  readonly filtered = computed(() => this.store.questions().filter(question =>
    (!this.category() || question.category === this.category())
    && question.text.toLocaleLowerCase().includes(this.search().trim().toLocaleLowerCase())));
  private readonly activeId = computed(() => this.store.active()?.id);

  constructor() {
    effect(() => {
      this.activeId();
      this.search.set('');
      this.category.set('');
      this.editorOpen.set(false);
      this.editing.set(null);
      this.deleting.set(null);
    });
  }

  edit(question: Question | null = null): void {
    this.editing.set(question);
    this.editorOpen.set(true);
  }

  start(): void {
    if (this.store.session() || this.store.start({
      randomizeQuestions: this.randomizeQuestions(),
      randomizeAnswers: this.randomizeAnswers(),
      questionsPerPage: this.questionsPerPage(),
    })) {
      void this.router.navigate(['/test', this.store.active()?.id, 'play']);
    }
  }

  remove(): void {
    const question = this.deleting();
    if (question && this.store.remove(question.id)) this.deleting.set(null);
  }
}
