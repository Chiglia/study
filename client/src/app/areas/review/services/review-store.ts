import { computed, Injectable, signal } from '@angular/core';
import type { ReviewDocument, ReviewDocumentDraft } from './review.models';
import { parseReviewDocumentDraft, scheduleReview } from './review.models';
import { createReviewDocuments, parseReviewLibrary } from './review-library';

@Injectable({ providedIn: 'root' })
export class ReviewStore {
  private readonly key = 'quizflow.review.v1';
  private readonly data = signal<ReviewDocument[]>([]);
  readonly error = signal('');
  readonly blocked = signal(false);
  readonly documents = computed(() => this.data());

  constructor() {
    try {
      const saved = localStorage.getItem(this.key);
      if (saved) {
        const library = parseReviewLibrary(saved);
        this.data.set(library.documents);
        if (library.migrated) this.persist(library.documents);
      }
    } catch (error) {
      console.error('QuizFlow: lettura archivio ripasso non riuscita', error);
      this.error.set('reviewStudio.storageRead');
      this.blocked.set(true);
    }
  }

  find(id: string): ReviewDocument | null {
    return this.data().find(document => document.id === id) ?? null;
  }

  create(draft: ReviewDocumentDraft): string | null {
    const [document] = createReviewDocuments([draft], Date.now());
    return this.persist([...this.data(), document]) ? document.id : null;
  }

  update(id: string, draft: ReviewDocumentDraft): boolean {
    const current = this.find(id);
    if (!current) return false;
    const normalized = parseReviewDocumentDraft(draft);
    const updated: ReviewDocument = { ...current, ...normalized, updatedAt: Date.now() };
    return this.persist(this.data().map(document => document.id === id ? updated : document));
  }

  importDocuments(drafts: ReviewDocumentDraft[]): boolean {
    return this.persist([...this.data(), ...createReviewDocuments(drafts, Date.now())]);
  }

  remove(id: string): boolean {
    return this.persist(this.data().filter(document => document.id !== id));
  }

  recordReview(id: string, remembered: boolean): boolean {
    const document = this.find(id);
    if (!document) return false;
    const reviewed = scheduleReview(document, remembered, Date.now());
    return this.persist(this.data().map(item => item.id === id ? reviewed : item));
  }

  private persist(documents: ReviewDocument[]): boolean {
    if (this.blocked()) return false;
    try {
      localStorage.setItem(this.key, JSON.stringify({ version: 2, documents }));
      this.data.set(documents);
      this.error.set('');
      return true;
    } catch (error) {
      console.error('QuizFlow: salvataggio archivio ripasso non riuscito', error);
      this.error.set('reviewStudio.storageWrite');
      return false;
    }
  }
}
