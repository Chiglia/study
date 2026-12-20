import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { ReviewLessonCards } from '../../components/review-lesson-cards/review-lesson-cards';
import { ReviewSubjectHero } from '../../components/review-subject-hero/review-subject-hero';
import { ReviewCatalogService } from '../../services/review-catalog.service';
import type { ReviewPreset } from '../../services/review-import';
import { reviewSubjectTheme } from '../../services/review-subject.utils';

@Component({
  selector: 'app-review-subject',
  imports: [RouterLink, TranslocoDirective, ReviewLessonCards, ReviewSubjectHero],
  templateUrl: './review-subject.html',
})
export class ReviewSubject {
  readonly catalog = inject(ReviewCatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly lessons = computed(() =>
    this.catalog.lessons().filter(lesson => lesson.subjectId === this.params().get('subjectId')));
  readonly subject = computed(() => this.lessons()[0]?.subject ?? null);
  readonly subjectTheme = reviewSubjectTheme;

  constructor() {
    void this.catalog.load();
  }

  startLesson(lesson: ReviewPreset): void {
    void this.router.navigate(['/review/lesson', lesson.id]);
  }
}
