import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { QuizStore } from '../../services/quiz-store';
import { QuizCollection } from '../../services/quiz.models';
import { TestSelector } from '../../../../components/test-selector/test-selector';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

type TestSort = 'modified-desc' | 'modified-asc' | 'name-asc' | 'name-desc'
  | 'questions-desc' | 'questions-asc' | 'sessions-desc' | 'sessions-asc';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, FormsModule, RouterLink, TestSelector, TranslocoDirective, InputTextModule, SelectModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  readonly store = inject(QuizStore);
  private readonly transloco = inject(TranslocoService);
  private readonly activeLang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });
  readonly search = signal('');
  readonly sortBy = signal<TestSort>('modified-desc');
  readonly sortOptions = computed(() => {
    this.activeLang();
    return [
      { value: 'modified-desc', label: this.transloco.translate('dashboard.sortModifiedDesc') },
      { value: 'modified-asc', label: this.transloco.translate('dashboard.sortModifiedAsc') },
      { value: 'name-asc', label: this.transloco.translate('dashboard.sortNameAsc') },
      { value: 'name-desc', label: this.transloco.translate('dashboard.sortNameDesc') },
      { value: 'questions-desc', label: this.transloco.translate('dashboard.sortQuestionsDesc') },
      { value: 'questions-asc', label: this.transloco.translate('dashboard.sortQuestionsAsc') },
      { value: 'sessions-desc', label: this.transloco.translate('dashboard.sortSessionsDesc') },
      { value: 'sessions-asc', label: this.transloco.translate('dashboard.sortSessionsAsc') },
    ];
  });
  readonly questionCount = computed(() => this.store.collections()
    .reduce((sum, test) => sum + test.questions.length, 0));
  readonly completedCount = computed(() => this.store.collections()
    .reduce((sum, test) => sum + test.results.length, 0));
  readonly filteredCollections = computed(() => {
    const query = this.normalize(this.search().trim());
    const filtered = this.store.collections().filter(test =>
      this.normalize(test.name).includes(query));
    return [...filtered].sort((a, b) => this.compareTests(a, b, this.sortBy()));
  });

  clearFilters(): void {
    this.search.set('');
  }

  private compareTests(
    a: QuizCollection,
    b: QuizCollection,
    sort: TestSort,
  ): number {
    switch (sort) {
      case 'modified-asc':
        return (a.modifiedAt ?? 0) - (b.modifiedAt ?? 0);
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'questions-desc':
        return b.questions.length - a.questions.length;
      case 'questions-asc':
        return a.questions.length - b.questions.length;
      case 'sessions-desc':
        return b.results.length - a.results.length;
      case 'sessions-asc':
        return a.results.length - b.results.length;
      default:
        return (b.modifiedAt ?? 0) - (a.modifiedAt ?? 0);
    }
  }

  private normalize(value: string): string {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  }
}
