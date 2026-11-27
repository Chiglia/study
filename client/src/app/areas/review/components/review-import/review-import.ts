import { Component, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { ModalFocus } from '../../../../services/modal-focus';
import { ReviewStore } from '../../services/review-store';
import { parseReviewFile } from '../../services/review-import';
import { ReviewCatalog } from '../review-catalog/review-catalog';

@Component({
  selector: 'app-review-import',
  imports: [ModalFocus, ReviewCatalog, TranslocoDirective, ButtonModule],
  templateUrl: './review-import.html',
})
export class ReviewImport {
  readonly store = inject(ReviewStore);
  private readonly transloco = inject(TranslocoService);
  readonly templateHref = new URL('review-template.json', inject(DOCUMENT).baseURI).href;
  readonly open = signal(false);
  readonly source = signal<'catalog' | 'file'>('file');
  readonly error = signal('');
  readonly loading = signal(false);
  readonly message = signal('');
  private request = 0;

  show(): void {
    this.source.set('file');
    this.error.set('');
    this.message.set('');
    this.open.set(true);
  }

  close(): void {
    this.request++;
    this.loading.set(false);
    this.open.set(false);
  }

  navigateTabs(event: KeyboardEvent): void {
    if (this.loading() || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const source = event.key === 'Home' ? 'file' : event.key === 'End' ? 'catalog'
      : this.source() === 'file' ? 'catalog' : 'file';
    this.source.set(source);
    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.querySelector<HTMLButtonElement>(`#review-import-${source}-tab`)?.focus();
    }
  }

  async importFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const request = ++this.request;
    this.error.set('');
    this.loading.set(true);
    try {
      if (!file.name.toLocaleLowerCase().endsWith('.json')) {
        throw new Error('Unsupported review file type');
      }
      const materials = parseReviewFile(await file.text());
      if (request === this.request) this.save(materials);
    } catch (error) {
      if (request === this.request) {
        console.error('QuizFlow: importazione materiale non riuscita', error);
        this.error.set(error instanceof SyntaxError
          ? this.transloco.translate('errors.invalidJson')
          : this.transloco.translate('reviewImport.invalidFile'));
      }
    } finally {
      if (request === this.request) this.loading.set(false);
      input.value = '';
    }
  }

  private save(documents: ReturnType<typeof parseReviewFile>): void {
    if (!this.store.importDocuments(documents)) {
      this.error.set(this.store.error() || this.transloco.translate('reviewImport.importFailed'));
      return;
    }
    this.message.set(this.transloco.translate('reviewImport.importedMessage', { count: documents.length }));
    this.close();
  }
}
