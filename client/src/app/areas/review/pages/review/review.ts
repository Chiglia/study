import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ReviewBlock, ReviewDocument } from '../../services/review.models';
import { ReviewStore } from '../../services/review-store';
import { ReviewSessionStore } from '../../services/review-session.store';
import { ReviewImport } from '../../components/review-import/review-import';
import { ReviewPreset } from '../../services/review-import';
import { ReviewCatalogService } from '../../services/review-catalog.service';
import { reviewSubjectIcon } from '../../services/review-subject.utils';
import { ModalFocus } from '../../../../services/modal-focus';

@Component({
  selector: 'app-review',
  imports: [FormsModule, RouterLink, TranslocoDirective, InputTextModule, ReviewImport, ModalFocus],
  templateUrl: './review.html',
})
export class Review {
  readonly store = inject(ReviewStore);
  readonly sessionStore = inject(ReviewSessionStore);
  private readonly catalogStore = inject(ReviewCatalogService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  readonly language = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });
  readonly search = signal('');
  readonly catalog = this.catalogStore.lessons;
  readonly catalogLoading = this.catalogStore.loading;
  readonly catalogError = this.catalogStore.error;
  readonly subjectIcon = reviewSubjectIcon;
  readonly selectedSubject = signal<string | null>(null);
  readonly showDiscardConfirmation = signal(false);
  readonly incompleteLessonTitle = computed(() => {
    const id = this.sessionStore.activeSession()?.lessonId;
    return this.catalog().find(lesson => lesson.id === id)?.title ?? '';
  });
  readonly incompletePrompt = computed(() => {
    const title = this.incompleteLessonTitle();
    return this.language() === 'it'
      ? title ? `Hai lasciato a metà "${title}". Vuoi finirla?` : 'Hai lasciato una lezione a metà. Vuoi finirla?'
      : title ? `You left "${title}" unfinished. Would you like to finish it?` : 'You left a lesson unfinished. Would you like to finish it?';
  });
  readonly continueLessonLabel = computed(() => this.language() === 'it' ? 'Continua la lezione' : 'Continue lesson');
  readonly discardLessonLabel = computed(() => this.language() === 'it' ? 'Elimina sessione' : 'Discard session');
  readonly discardConfirmationTitle = computed(() => this.language() === 'it'
    ? 'Eliminare la sessione?' : 'Discard this session?');
  readonly discardConfirmationMessage = computed(() => this.language() === 'it'
    ? 'Il progresso della lezione incompleta verrà eliminato.'
    : 'Progress on this unfinished lesson will be deleted.');
  readonly cancelLabel = computed(() => this.language() === 'it' ? 'Annulla' : 'Cancel');
  readonly subjects = computed(() => {
    const groups = new Map<string, ReviewPreset[]>();
    for (const lesson of this.catalog()) {
      groups.set(lesson.subject, [...(groups.get(lesson.subject) ?? []), lesson]);
    }
    return [...groups].map(([name, lessons]) => ({ name, lessons }));
  });
  readonly selectedLessons = computed(() =>
    this.subjects().find(subject => subject.name === this.selectedSubject())?.lessons ?? []);
  readonly filteredDocuments = computed(() => {
    const query = this.search().trim().toLocaleLowerCase();
    return this.store.documents()
      .filter(document => `${document.title} ${document.subject} ${this.textContent(document.blocks)}`
        .toLocaleLowerCase().includes(query))
      .sort((a, b) => a.dueAt - b.dueAt || b.updatedAt - a.updatedAt);
  });

  constructor() {
    void this.catalogStore.load();
  }

  loadCatalog(): Promise<void> {
    return this.catalogStore.load(true);
  }

  startLesson(lesson: ReviewPreset): void {
    void this.router.navigate(['/review/lesson', lesson.id]);
  }

  continueIncompleteLesson(): void {
    const session = this.sessionStore.activeSession();
    if (session) {
      void this.router.navigate(['/review/lesson', session.lessonId], {
        queryParams: { step: session.stepIndex + 1 },
      });
    }
  }

  discardIncompleteLesson(): void {
    if (this.sessionStore.discard()) this.showDiscardConfirmation.set(false);
  }

  isDue(document: ReviewDocument): boolean {
    return document.dueAt <= Date.now();
  }

  preview(document: ReviewDocument): string {
    const block = document.blocks.find(item => item.type === 'paragraph' || item.type === 'heading');
    const text = block?.text ?? this.textContent(document.blocks);
    return text.length > 120 ? `${text.slice(0, 117)}…` : text;
  }

  lessonPreview(lesson: ReviewPreset): string {
    const text = lesson.blocks.map(block => this.blockText(block)).join(' ');
    return text.length > 130 ? `${text.slice(0, 127)}…` : text;
  }

  private textContent(blocks: ReviewBlock[]): string {
    return blocks.map(block => this.blockText(block)).join(' ');
  }

  private blockText(block: ReviewBlock): string {
    switch (block.type) {
      case 'paragraph':
      case 'heading':
        return block.text;
      case 'image':
        return block.alt;
      case 'mindmap':
        return `${block.central} ${block.concepts.join(' ')}`;
      case 'chart':
        return `${block.title} ${block.points.map(point => point.label).join(' ')}`;
      case 'exercise':
        return `${block.question} ${block.options.join(' ')}`;
    }
  }
}
