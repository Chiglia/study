import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ReviewStore } from '../../services/review-store';
import { ReviewPreset, parseReviewCatalog } from '../../services/review-import';

@Component({
  selector: 'app-review-catalog',
  imports: [FormsModule, TranslocoDirective, ButtonModule, InputTextModule],
  templateUrl: './review-catalog.html',
})
export class ReviewCatalog {
  readonly store = inject(ReviewStore);
  private readonly transloco = inject(TranslocoService);
  readonly materials = signal<ReviewPreset[]>([]);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly message = signal('');
  readonly added = signal(new Set<string>());
  readonly filtered = computed(() => {
    const query = this.normalize(this.query().trim());
    return this.materials().filter(item =>
      this.normalize(`${item.title} ${item.subject} ${this.textContent(item)}`).includes(query));
  });

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const response = await fetch(new URL('review-catalog.json', document.baseURI));
      if (!response.ok) throw new Error('Review catalog request failed');
      this.materials.set(parseReviewCatalog(await response.json(), this.transloco.getActiveLang()));
    } catch (error) {
      console.error('QuizFlow: caricamento catalogo ripasso non riuscito', error);
      this.error.set(this.transloco.translate('reviewImport.catalogLoad'));
    } finally {
      this.loading.set(false);
    }
  }

  add(item: ReviewPreset): void {
    if (this.added().has(item.id) || this.store.blocked()) return;
    this.message.set('');
    const { id, ...draft } = item;
    if (this.store.importDocuments([draft])) {
      this.added.update(ids => new Set([...ids, id]));
      this.message.set(this.transloco.translate('reviewImport.addedMessage', { name: item.title }));
    }
  }

  private normalize(value: string): string {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  }

  private textContent(item: ReviewPreset): string {
    return item.blocks.map(block => {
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
        case 'reflection':
          return `${block.question} ${block.answer}`;
        case 'fill-blank':
          return `${block.question} ${block.before} ${block.after}`;
        case 'html-examples':
          return block.examples.map(example => `${example.tag} ${example.text} ${example.detail ?? ''} ${example.note}`).join(' ');
      }
    }).join(' ');
  }
}
