import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { reviewSubjectArtwork, reviewSubjectIcon, reviewSubjectTheme } from '../../services/review-subject.utils';

@Component({
  selector: 'app-review-subject-hero',
  imports: [TranslocoDirective],
  templateUrl: './review-subject-hero.html',
})
export class ReviewSubjectHero {
  readonly subject = input.required<string>();
  readonly theme = computed(() => reviewSubjectTheme(this.subject()));
  readonly artwork = computed(() => reviewSubjectArtwork(this.subject()));
  readonly icon = computed(() => reviewSubjectIcon(this.subject()));
}
