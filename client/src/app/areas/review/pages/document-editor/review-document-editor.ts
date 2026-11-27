import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ReviewBlock, ReviewDocumentDraft, parseReviewDocumentDraft } from '../../services/review.models';
import { ReviewStore } from '../../services/review-store';
import { ModalFocus } from '../../../../services/modal-focus';
import {
  parseReviewPoints, readReviewImage, reviewChartBars, reviewEventValue, reviewImageError, reviewPointsText,
} from './review-document-editor.utils';

type NewBlock = 'paragraph' | 'heading' | 'mindmap' | 'chart';

@Component({
  selector: 'app-review-document-editor',
  imports: [FormsModule, RouterLink, TranslocoDirective, ModalFocus],
  templateUrl: './review-document-editor.html',
})
export class ReviewDocumentEditor {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  readonly store = inject(ReviewStore);
  readonly documentId = signal<string | null>(null);
  readonly notFound = signal(false);
  readonly title = signal('');
  readonly subject = signal('');
  readonly blocks = signal<ReviewBlock[]>([{ type: 'paragraph', text: '' }]);
  readonly error = signal('');
  readonly status = signal('');
  readonly confirmDelete = signal(false);
  readonly valid = computed(() => {
    try {
      parseReviewDocumentDraft(this.draft());
      return true;
    } catch {
      return false;
    }
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    const document = this.store.find(id);
    if (!document) {
      this.notFound.set(true);
      return;
    }
    this.documentId.set(id);
    this.title.set(document.title);
    this.subject.set(document.subject);
    this.blocks.set(document.blocks);
  }

  addBlock(type: NewBlock): void {
    const additions: Record<NewBlock, ReviewBlock> = {
      paragraph: { type: 'paragraph', text: '' },
      heading: { type: 'heading', text: '' },
      mindmap: { type: 'mindmap', central: '', concepts: ['', ''] },
      chart: { type: 'chart', title: '', points: [{ label: '', value: 0 }, { label: '', value: 0 }] },
    };
    this.change(blocks => [...blocks, additions[type]]);
  }

  async addImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const imageError = reviewImageError(file);
    if (imageError) {
      this.error.set(imageError);
      input.value = '';
      return;
    }
    try {
      const src = await readReviewImage(file);
      this.change(blocks => [...blocks, {
        type: 'image', src, alt: file.name.replace(/\.[^.]+$/, ''),
      }]);
    } catch (error) {
      console.error('QuizFlow: lettura immagine non riuscita', error);
      this.error.set('reviewEditor.imageRead');
    } finally {
      input.value = '';
    }
  }

  updateText(index: number, event: Event): void {
    const text = reviewEventValue(event);
    this.updateBlock(index, block =>
      block.type === 'paragraph' || block.type === 'heading' ? { ...block, text } : block);
  }

  updateImageAlt(index: number, event: Event): void {
    const alt = reviewEventValue(event);
    this.updateBlock(index, block => block.type === 'image' ? { ...block, alt } : block);
  }

  updateCentral(index: number, event: Event): void {
    const central = reviewEventValue(event);
    this.updateBlock(index, block => block.type === 'mindmap' ? { ...block, central } : block);
  }

  updateConcepts(index: number, event: Event): void {
    const concepts = reviewEventValue(event).split(/\r?\n/).map(item => item.trim()).filter(Boolean);
    this.updateBlock(index, block => block.type === 'mindmap' ? { ...block, concepts } : block);
  }

  updateChartTitle(index: number, event: Event): void {
    const title = reviewEventValue(event);
    this.updateBlock(index, block => block.type === 'chart' ? { ...block, title } : block);
  }

  updatePoints(index: number, event: Event): void {
    const points = parseReviewPoints(reviewEventValue(event));
    this.updateBlock(index, block => block.type === 'chart' ? { ...block, points } : block);
  }

  moveBlock(index: number, offset: -1 | 1): void {
    const target = index + offset;
    if (target < 0 || target >= this.blocks().length) return;
    this.change(blocks => {
      const reordered = [...blocks];
      [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
      return reordered;
    });
  }

  removeBlock(index: number): void {
    if (this.blocks().length <= 1) return;
    this.change(blocks => blocks.filter((_, position) => position !== index));
  }

  markChanged(): void {
    this.status.set('');
    this.error.set('');
  }

  save(): void {
    const isNew = !this.documentId();
    const id = this.saveDraft();
    if (id && isNew) void this.router.navigate(['/review', id], { replaceUrl: true });
  }

  markStudied(remembered: boolean): void {
    const id = this.saveDraft();
    if (!id || !this.store.recordReview(id, remembered)) return;
    void this.router.navigate(['/review']);
  }

  deleteDocument(): void {
    const id = this.documentId();
    if (id && this.store.remove(id)) void this.router.navigate(['/review']);
  }

  pointsText = reviewPointsText;
  chartBars = reviewChartBars;

  private saveDraft(): string | null {
    this.error.set('');
    let draft: ReviewDocumentDraft;
    try {
      draft = parseReviewDocumentDraft(this.draft());
    } catch {
      this.error.set(this.transloco.translate('reviewEditor.validation'));
      return null;
    }
    const id = this.documentId();
    if (id) {
      if (!this.store.update(id, draft)) {
        this.error.set(this.store.error() || this.transloco.translate('reviewEditor.saveFailed'));
        return null;
      }
    } else {
      const created = this.store.create(draft);
      if (!created) {
        this.error.set(this.store.error() || this.transloco.translate('reviewEditor.saveFailed'));
        return null;
      }
      this.documentId.set(created);
    }
    this.status.set(this.transloco.translate('reviewEditor.saved'));
    return this.documentId();
  }

  private draft(): ReviewDocumentDraft {
    return { title: this.title(), subject: this.subject(), blocks: this.blocks() };
  }

  private change(update: (blocks: ReviewBlock[]) => ReviewBlock[]): void {
    this.blocks.update(update);
    this.status.set('');
    this.error.set('');
  }

  private updateBlock(index: number, update: (block: ReviewBlock) => ReviewBlock): void {
    this.change(blocks => blocks.map((block, position) => position === index ? update(block) : block));
  }

}
