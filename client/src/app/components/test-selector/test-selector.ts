import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { QuizStore } from '../../areas/test/services/quiz-store';
import { ModalFocus } from '../../services/modal-focus';
import { TestImport } from '../test-import/test-import';
import { TranslocoDirective } from '@jsverse/transloco';
import { QUESTIONS_PER_ESTIMATED_TEST } from '../../areas/test/services/storage-capacity';
import { ButtonModule } from 'primeng/button';
import { TestMerge } from '../test-merge/test-merge';

@Component({
  selector: 'app-test-selector',
  imports: [FormsModule, ModalFocus, TestImport, TestMerge, TranslocoDirective, ButtonModule],
  templateUrl: './test-selector.html',
  styleUrl: './test-selector.css',
})
export class TestSelector {
  readonly questionsPerEstimate = QUESTIONS_PER_ESTIMATED_TEST;
  readonly store = inject(QuizStore);
  private readonly router = inject(Router);
  readonly variant = input<'create' | 'manage'>('create');
  readonly mode = signal<'create' | 'rename' | 'delete' | null>(null);
  readonly merging = signal(false);
  name = '';
  targetId = '';
  validation = '';

  open(mode: 'create' | 'rename' | 'delete'): void {
    this.name = mode === 'create' ? '' : this.store.active()?.name ?? '';
    this.targetId = this.store.active()?.id ?? '';
    this.validation = '';
    this.mode.set(mode);
  }

  save(): void {
    if (!this.name.trim()) {
      this.validation = 'selector.nameRequired';
      return;
    }
    if (this.store.saveTest(this.name, this.mode() === 'rename' ? this.targetId : undefined)) {
      this.mode.set(null);
      void this.router.navigate(['/test', this.store.active()?.id]);
    }
  }

  remove(): void {
    if (this.store.deleteTest(this.targetId)) {
      this.mode.set(null);
      void this.router.navigate(['/test']);
    }
  }
}
