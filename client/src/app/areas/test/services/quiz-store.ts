import { computed, inject, Injectable, signal } from '@angular/core';
import { Question, QuizCollection, QuizLibrary } from './quiz.models';
import { advanceQuestion, answerQuestion, createSession, incorrectQuestionIds } from './quiz-state';
import { CatalogTest, importCatalogTest, prepareCatalogTest } from './test-catalog';
import { TranslocoService } from '@jsverse/transloco';
import { translateError } from './translate-error';
import { estimateStorage } from './storage-capacity';
import { mergeTests } from './merge-tests';
import { ReviewCatalogService } from '../../review/services/review-catalog.service';
import { normalizeCategories } from './quiz-categories';
import {
  activeCollection, deleteCollection, emptyLibrary, parseLibrary,
  recentCollections, saveCollection, selectCollection, updateCollection,
} from './quiz-library';

@Injectable({ providedIn: 'root' })
export class QuizStore {
  private readonly transloco = inject(TranslocoService);
  private readonly reviewCatalog = inject(ReviewCatalogService);
  private readonly key = 'quizflow.data.v1';
  private readonly data = signal<QuizLibrary>(emptyLibrary());
  readonly error = signal('');
  readonly blocked = signal(false);
  readonly categoriesLoading = this.reviewCatalog.loading;
  readonly categoriesError = this.reviewCatalog.error;
  readonly collections = computed(() => this.data().collections);
  readonly active = computed(() => this.collections().length ? activeCollection(this.data()) : null);
  readonly recent = computed(() => recentCollections(this.collections()));
  readonly questions = computed(() => this.active()?.questions ?? []);
  readonly session = computed(() => this.active()?.session ?? null);
  readonly results = computed(() => this.active()?.results ?? []);
  readonly storageEstimate = computed(() => {
    this.data();
    return estimateStorage(this.data());
  });
  readonly current = computed(() => {
    const session = this.session();
    return session?.questions.find(question => question.id === session.queue[0]);
  });

  constructor() {
    try {
      const saved = localStorage.getItem(this.key);
      if (saved) {
        const library = parseLibrary(saved);
        const serialized = JSON.stringify(library);
        if (saved !== serialized) localStorage.setItem(this.key, serialized);
        this.data.set(library);
      }
    } catch (error) {
      console.error('QuizFlow: lettura localStorage non riuscita', error);
      this.error.set(this.transloco.translate('errors.storageRead'));
      this.blocked.set(true);
    }
    void this.loadCategories();
  }

  async loadCategories(retry = false): Promise<void> {
    await this.reviewCatalog.load(retry);
    if (!this.categoriesError() && !this.blocked()) {
      const normalized = normalizeCategories(this.data(), this.reviewCatalog.baseLessons());
      if (normalized !== this.data()) this.persist(normalized);
    }
  }

  save(question: Question): boolean {
    const questions = this.questions();
    const exists = questions.some(item => item.id === question.id);
    return this.patch({
      questions: exists ? questions.map(item => item.id === question.id ? question : item)
        : [...questions, question],
    }, true);
  }

  remove(id: string): boolean {
    return this.patch({ questions: this.questions().filter(item => item.id !== id) }, true);
  }

  start(options?: { randomizeQuestions?: boolean; randomizeAnswers?: boolean; questionsPerPage?: number | 'all' }): boolean {
    return this.patch({ session: createSession(this.questions(), options) });
  }

  cancelSession(): boolean {
    return this.patch({ session: null });
  }

  retryIncorrect(): boolean {
    const result = this.results().at(-1);
    const ids = result?.incorrectQuestionIds;
    const questions = ids?.map(id => this.questions().find(question => question.id === id))
      .filter((question): question is Question => question !== undefined);
    if (!questions?.length) return false;
    const results = this.results().map((item, index) => {
      if (index !== this.results().length - 1) return item;
      const { incorrectQuestionIds, ...summary } = item;
      return summary;
    });
    return this.patch({ session: createSession(questions), results });
  }

  answer(option: number, id?: string): void {
    const session = this.session();
    if (session) this.patch({ session: answerQuestion(session, option, id) });
  }

  next(): void {
    const session = this.session();
    if (!session) return;
    const next = advanceQuestion(session);
    if (next.queue.length) {
      this.patch({ session: next });
      return;
    }
    const correct = next.questions.filter(question => next.answers[question.id] === question.correct).length;
    const result = {
      id: crypto.randomUUID(), total: next.questions.length, correct, date: new Date().toISOString(),
      incorrectQuestionIds: incorrectQuestionIds(next),
    };
    this.patch({ session: null, results: [...this.results(), result] });
  }

  select(id: string): boolean {
    return this.changeLibrary(() => selectCollection(this.data(), id));
  }

  saveTest(name: string, id: string = crypto.randomUUID()): boolean {
    return this.changeLibrary(() => saveCollection(this.data(), id, name));
  }

  importTest(test: CatalogTest): boolean {
    return this.changeLibrary(() => importCatalogTest(this.data(), test));
  }

  startCatalogTest(test: CatalogTest): boolean {
    return this.changeLibrary(() => prepareCatalogTest(this.data(), test));
  }

  deleteTest(id: string): boolean {
    return this.changeLibrary(() => deleteCollection(this.data(), id));
  }

  mergeTests(ids: string[], name: string, deleteSources: boolean): boolean {
    return this.changeLibrary(() => mergeTests(this.data(), ids, name, deleteSources));
  }

  private changeLibrary(change: () => QuizLibrary): boolean {
    try {
      return this.persist(change());
    } catch (error) {
      console.error('QuizFlow: modifica test non riuscita', error);
      this.error.set(translateError(error, this.transloco));
      return false;
    }
  }

  private patch(patch: Partial<Pick<QuizCollection, 'questions' | 'session' | 'results'>>, modified = false): boolean {
    return this.changeLibrary(() => updateCollection(this.data(), patch, modified ? Date.now() : undefined));
  }

  reset(): void {
    try {
      localStorage.removeItem(this.key);
      this.data.set(emptyLibrary());
      this.blocked.set(false);
      this.error.set('');
    } catch (error) {
      console.error('QuizFlow: ripristino localStorage non riuscito', error);
      this.error.set(this.transloco.translate('errors.storageReset'));
    }
  }

  private persist(data: QuizLibrary): boolean {
    if (this.blocked()) return false;
    if (this.reviewCatalog.baseLessons().length) {
      data = normalizeCategories(data, this.reviewCatalog.baseLessons());
    }
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
      this.data.set(data);
      this.error.set('');
      return true;
    } catch (error) {
      console.error('QuizFlow: salvataggio localStorage non riuscito', error);
      this.error.set(this.transloco.translate('errors.storageWrite'));
      return false;
    }
  }
}
