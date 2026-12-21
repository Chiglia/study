import { computed, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { parseReviewCatalog, ReviewPreset } from './review-import';
import { indexReviewLessons } from './review-search.utils';

@Injectable({ providedIn: 'root' })
export class ReviewCatalogService {
  readonly lessons = signal<ReviewPreset[]>([]);
  readonly baseLessons = signal<ReviewPreset[]>([]);
  readonly searchIndex = computed(() => indexReviewLessons(this.lessons()));
  readonly loading = signal(false);
  readonly error = signal(false);
  private loaded = false;
  private request: Promise<void> | null = null;
  private catalogData: unknown = null;

  constructor(private readonly transloco: TranslocoService) {
    this.transloco.langChanges$.subscribe(language => {
      if (this.catalogData !== null) {
        this.lessons.set(parseReviewCatalog(this.catalogData, language));
      }
    });
  }

  load(retry = false): Promise<void> {
    if (this.request) return this.request;
    if (this.loaded && !retry) return Promise.resolve();
    this.loading.set(true);
    this.error.set(false);
    this.request = this.fetchCatalog().finally(() => {
      this.loading.set(false);
      this.request = null;
    });
    return this.request;
  }

  find(id: string): ReviewPreset | null {
    return this.lessons().find(lesson => lesson.id === id) ?? null;
  }

  private async fetchCatalog(): Promise<void> {
    try {
      const response = await fetch(new URL('review-catalog.json', document.baseURI));
      if (!response.ok) throw new Error('Review catalog request failed');
      const catalogData: unknown = await response.json();
      const lessons = parseReviewCatalog(catalogData, this.transloco.getActiveLang());
      this.baseLessons.set(parseReviewCatalog(catalogData, 'it'));
      this.catalogData = catalogData;
      this.lessons.set(lessons);
      this.loaded = true;
    } catch (error) {
      console.error('QuizFlow: caricamento percorsi di ripasso non riuscito', error);
      this.error.set(true);
    }
  }
}
