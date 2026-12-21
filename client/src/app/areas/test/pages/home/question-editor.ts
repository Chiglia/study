import { Component, computed, inject, input, OnInit, output } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Question } from '../../services/quiz.models';
import { QuizStore } from '../../services/quiz-store';
import { ReviewCatalogService } from '../../../review/services/review-catalog.service';
import { GENERAL_CATEGORY, reviewCategories } from '../../services/quiz-categories';
import { ModalFocus } from '../../../../services/modal-focus';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-question-editor',
  imports: [FormsModule, ModalFocus, TranslocoDirective, SelectModule],
  templateUrl: './question-editor.html',
  styleUrl: './question-editor.css',
})
export class QuestionEditor implements OnInit {
  readonly question = input<Question | null>(null);
  readonly closed = output<void>();
  readonly store = inject(QuizStore);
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
  text = '';
  category = GENERAL_CATEGORY;
  options = ['', '', '', ''];
  correct = -1;
  submitted = false;

  ngOnInit(): void {
    const question = this.question();
    if (question) {
      this.text = question.text;
      this.category = question.category;
      this.options = [...question.options];
      this.correct = question.correct;
    }
  }

  get valid(): boolean {
    const options = this.options.map(option => option.trim().toLocaleLowerCase());
    return !!this.text.trim() && options.every(Boolean)
      && new Set(options).size === options.length && this.correct >= 0
      && this.correct < this.options.length;
  }

  removeOption(index: number): void {
    this.options.splice(index, 1);
    if (this.correct === index) this.correct = -1;
    else if (this.correct > index) this.correct--;
  }

  save(): void {
    this.submitted = true;
    if (!this.valid) return;
    if (this.store.save({
      id: this.question()?.id ?? crypto.randomUUID(),
      text: this.text.trim(), category: this.category,
      options: this.options.map(option => option.trim()), correct: this.correct,
    })) this.closed.emit();
  }
}
