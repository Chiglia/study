import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { QuizStore } from '../../areas/test/services/quiz-store';
import { ModalFocus } from '../../services/modal-focus';

@Component({
  selector: 'app-test-merge',
  imports: [FormsModule, TranslocoDirective, ButtonModule, ModalFocus],
  templateUrl: './test-merge.html',
})
export class TestMerge implements OnInit {
  readonly sourceId = input.required<string>();
  readonly sourceName = input.required<string>();
  readonly closed = output<void>();
  readonly store = inject(QuizStore);
  private readonly router = inject(Router);
  readonly stage = signal<'select' | 'confirm'>('select');
  readonly selectedIds = signal<string[]>([]);
  readonly available = computed(() => this.store.collections().filter(test => test.id !== this.sourceId()));
  name = '';
  deleteSources = true;
  validation = '';

  ngOnInit(): void {
    this.name = this.sourceName();
  }

  toggle(id: string, selected: boolean): void {
    this.selectedIds.update(ids => selected ? [...ids, id] : ids.filter(item => item !== id));
  }

  confirm(): void {
    if (!this.name.trim()) {
      this.validation = 'selector.nameRequired';
      return;
    }
    if (!this.selectedIds().length) {
      this.validation = 'merge.selectRequired';
      return;
    }
    this.validation = '';
    this.stage.set('confirm');
  }

  merge(): void {
    if (this.store.mergeTests([this.sourceId(), ...this.selectedIds()], this.name, this.deleteSources)) {
      this.closed.emit();
      void this.router.navigate(['/test', this.store.active()?.id]);
    }
  }
}
