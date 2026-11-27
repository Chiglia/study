import { computed, Injectable, signal } from '@angular/core';
import type { ReviewDocument, ReviewDocumentDraft, ReviewScheduleState } from './review.models';
import { parseReviewDocumentDraft, scheduleReview, scheduleReviewProgress } from './review.models';
import { createReviewDocuments, parseReviewLibrary } from './review-library';

@Injectable({ providedIn: 'root' })
export class ReviewStore {
  private readonly key = 'quizflow.review.v1';
  private readonly lessonProgressKey = 'quizflow.review.lesson-progress.v1';
  private readonly data = signal<ReviewDocument[]>([]);
  private readonly lessonProgress = signal<Record<string, ReviewScheduleState>>({});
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
    this.loadLessonProgress();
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

  lessonDueAt(id: string): number | null {
    return this.lessonProgress()[id]?.dueAt ?? null;
  }

  isLessonDue(id: string, now = Date.now()): boolean {
    const dueAt = this.lessonDueAt(id);
    return dueAt !== null && dueAt <= now;
  }

  recordLessonReview(id: string, remembered: boolean): boolean {
    const previous = this.lessonProgress()[id] ?? { dueAt: 0, reviews: 0, intervalDays: 0 };
    const now = Date.now();
    const review = scheduleReviewProgress(previous, remembered, now);
    const updated = {
      ...this.lessonProgress(),
      [id]: review,
    };
    try {
      localStorage.setItem(this.lessonProgressKey, JSON.stringify(updated));
      this.lessonProgress.set(updated);
      this.error.set('');
      return true;
    } catch (error) {
      console.error('QuizFlow: salvataggio progressi percorsi non riuscito', error);
      this.error.set('reviewStudio.storageWrite');
      return false;
    }
  }

  private loadLessonProgress(): void {
    try {
      const saved = localStorage.getItem(this.lessonProgressKey);
      if (!saved) return;
      const value: unknown = JSON.parse(saved);
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new Error('Invalid guided lesson progress');
      }
      const progressById: Record<string, ReviewScheduleState> = {};
      for (const [id, progress] of Object.entries(value)) {
        if (!this.isProgress(progress)) throw new Error('Invalid guided lesson progress');
        progressById[id] = progress;
      }
      this.lessonProgress.set(progressById);
    } catch (error) {
      console.error('QuizFlow: lettura progressi percorsi non riuscita', error);
      this.error.set('reviewStudio.storageRead');
    }
  }

  private isProgress(value: unknown): value is ReviewScheduleState {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const progress = value as Record<string, unknown>;
    return typeof progress['dueAt'] === 'number' && Number.isFinite(progress['dueAt'])
      && typeof progress['reviews'] === 'number' && Number.isInteger(progress['reviews'])
      && progress['reviews'] >= 0
      && typeof progress['intervalDays'] === 'number' && Number.isInteger(progress['intervalDays'])
      && progress['intervalDays'] >= 0;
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
