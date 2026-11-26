import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { filter } from 'rxjs';
import { ThemeLanguageControls } from '../../../components/theme-language-controls/theme-language-controls';

@Component({
  selector: 'app-review-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslocoDirective, ThemeLanguageControls],
  templateUrl: './review-layout.html',
  styleUrl: './review-layout.css',
})
export class ReviewLayout {
  readonly mobileNavOpen = signal(false);
  private readonly router = inject(Router);

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(() => this.mobileNavOpen.set(false));
  }

}
