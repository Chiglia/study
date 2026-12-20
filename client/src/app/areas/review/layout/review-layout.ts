import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { filter } from 'rxjs';
import { ThemeLanguageControls } from '../../../components/theme-language-controls/theme-language-controls';
import { AppBrand } from '../../../components/app-brand/app-brand';
import { AppFooter } from '../../../components/app-footer/app-footer';
import { ReviewCatalogService } from '../services/review-catalog.service';
import { ReviewPreset } from '../services/review-import';
import { reviewSubjectIcon } from '../services/review-subject.utils';
import { groupLessonSteps } from '../pages/lesson/review-lesson.utils';
import { findReviewLessons } from '../services/review-search.utils';

@Component({
  selector: 'app-review-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslocoDirective, FormsModule, InputTextModule, ThemeLanguageControls, AppBrand, AppFooter],
  templateUrl: './review-layout.html',
  styleUrl: './review-layout.css',
})
export class ReviewLayout {
  readonly mobileNavOpen = signal(false);
  readonly catalog = inject(ReviewCatalogService);
  readonly sidebarSearch = signal('');
  readonly sidebarResults = computed(() => findReviewLessons(this.catalog.searchIndex(), this.sidebarSearch()));
  readonly subjectIcon = reviewSubjectIcon;
  readonly expandedSubject = signal<string | null>(null);
  readonly expandedLesson = signal<string | null>(null);
  readonly activeConcept = signal<{ lessonId: string; step: number } | null>(null);
  readonly subjects = computed(() => {
    const groups = new Map<string, ReviewPreset[]>();
    for (const lesson of this.catalog.lessons()) {
      groups.set(lesson.subject, [...(groups.get(lesson.subject) ?? []), lesson]);
    }
    return [...groups].map(([name, lessons]) => ({ name, lessons }));
  });
  private readonly router = inject(Router);

  constructor() {
    void this.catalog.load().then(() => this.syncActiveLesson());
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(() => {
      this.mobileNavOpen.set(false);
      this.syncActiveLesson();
    });
  }

  toggleSubject(subject: string): void {
    if (this.expandedSubject() === subject) {
      this.expandedSubject.set(null);
      this.expandedLesson.set(null);
      return;
    }
    this.expandedSubject.set(subject);
    this.expandedLesson.set(null);
  }

  toggleLesson(lesson: ReviewPreset): void {
    this.expandedSubject.set(lesson.subject);
    this.expandedLesson.update(id => id === lesson.id ? null : lesson.id);
  }

  lessonSteps(lesson: ReviewPreset): string[] {
    return groupLessonSteps(lesson.title, lesson.blocks).map(step => step.title);
  }

  isCurrentConcept(lessonId: string, step: number): boolean {
    const active = this.activeConcept();
    return active?.lessonId === lessonId && active.step === step;
  }

  private syncActiveLesson(): void {
    const segments = this.router.parseUrl(this.router.url).root.children['primary']?.segments
      .map(segment => segment.path) ?? [];
    if (segments[0] !== 'review' || segments[1] !== 'lesson' || !segments[2]) {
      this.activeConcept.set(null);
      return;
    }
    const lesson = this.catalog.find(segments[2]);
    if (!lesson) return;
    const requestedStep = Number(this.router.parseUrl(this.router.url).queryParams['step']);
    const step = Number.isInteger(requestedStep) && requestedStep > 0 ? requestedStep - 1 : 0;
    this.expandedSubject.set(lesson.subject);
    this.expandedLesson.set(lesson.id);
    this.activeConcept.set({ lessonId: lesson.id, step });
  }

}
