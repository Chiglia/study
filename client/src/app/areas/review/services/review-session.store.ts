import { Injectable, signal } from '@angular/core';

export interface ActiveReviewSession {
  lessonId: string;
  stepIndex: number;
}

@Injectable({ providedIn: 'root' })
export class ReviewSessionStore {
  private readonly key = 'quizflow.review.active-session.v1';
  readonly activeSession = signal<ActiveReviewSession | null>(null);
  readonly error = signal('');

  constructor() {
    try {
      const saved = localStorage.getItem(this.key);
      if (saved === null) return;
      const value: unknown = JSON.parse(saved);
      if (!this.isSession(value)) throw new Error('Invalid active review session');
      this.activeSession.set(value);
    } catch (error) {
      console.error('QuizFlow: lettura sessione di ripasso non riuscita', error);
      this.error.set('reviewStudio.storageRead');
    }
  }

  start(lessonId: string): boolean {
    const current = this.activeSession();
    if (current?.lessonId === lessonId) return true;
    return this.save({ lessonId, stepIndex: 0 });
  }

  updateStep(lessonId: string, stepIndex: number): boolean {
    const current = this.activeSession();
    if (!current || current.lessonId !== lessonId || current.stepIndex === stepIndex) return true;
    return this.save({ ...current, stepIndex });
  }

  complete(lessonId: string): boolean {
    if (this.activeSession()?.lessonId !== lessonId) return false;
    return this.clear();
  }

  discard(): boolean {
    return this.clear();
  }

  private save(session: ActiveReviewSession): boolean {
    try {
      localStorage.setItem(this.key, JSON.stringify(session));
      this.activeSession.set(session);
      this.error.set('');
      return true;
    } catch (error) {
      console.error('QuizFlow: salvataggio sessione di ripasso non riuscito', error);
      this.error.set('reviewStudio.storageWrite');
      return false;
    }
  }

  private clear(): boolean {
    try {
      localStorage.removeItem(this.key);
      this.activeSession.set(null);
      this.error.set('');
      return true;
    } catch (error) {
      console.error('QuizFlow: eliminazione sessione di ripasso non riuscita', error);
      this.error.set('reviewStudio.storageWrite');
      return false;
    }
  }

  private isSession(value: unknown): value is ActiveReviewSession {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const session = value as Record<string, unknown>;
    return typeof session['lessonId'] === 'string' && !!session['lessonId'].trim()
      && typeof session['stepIndex'] === 'number' && Number.isInteger(session['stepIndex'])
      && session['stepIndex'] >= 0;
  }
}
