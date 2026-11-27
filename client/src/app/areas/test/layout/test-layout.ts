import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { filter } from 'rxjs';
import { TestNavigation } from '../../../components/test-navigation/test-navigation';
import { ThemeLanguageControls } from '../../../components/theme-language-controls/theme-language-controls';
import { AppBrand } from '../../../components/app-brand/app-brand';
import { AppFooter } from '../../../components/app-footer/app-footer';
import { ModalFocus } from '../../../services/modal-focus';
import { QuizStore } from '../services/quiz-store';

@Component({
  selector: 'app-test-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ModalFocus, TestNavigation, TranslocoDirective, ThemeLanguageControls, AppBrand, AppFooter],
  templateUrl: './test-layout.html',
  styleUrl: './test-layout.css',
})
export class TestLayout {
  readonly store = inject(QuizStore);
  readonly help = signal(false);
  readonly mobileNavOpen = signal(false);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(() => this.mobileNavOpen.set(false));
  }

  reset(): void {
    if (confirm(this.transloco.translate('app.resetConfirm'))) {
      this.store.reset();
      if (!this.store.blocked()) void this.router.navigate(['/test']);
    }
  }
}
