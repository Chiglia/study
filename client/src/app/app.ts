import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, merge, startWith, switchMap } from 'rxjs';
import { LanguageService } from './services/language-service';
import { ThemeService } from './services/theme-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  private readonly language = inject(LanguageService);
  private readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly title = inject(Title);

  constructor() {
    merge(
      this.router.events.pipe(filter(event => event instanceof NavigationEnd)),
      this.transloco.langChanges$,
    ).pipe(
      startWith(null),
      switchMap(() => this.transloco.selectTranslate(this.titleKey())),
      takeUntilDestroyed(),
    ).subscribe(title => this.title.setTitle(title));
  }

  private titleKey(): string {
    const url = this.router.url.split('?')[0];
    if (/^\/test\/[^/]+\/play$/.test(url)) return 'titles.quiz';
    if (/^\/test\/[^/]+$/.test(url)) return 'titles.questions';
    if (url === '/test') return 'titles.dashboard';
    if (url === '/review') return 'titles.review';
    if (/^\/review\/subject\/[^/]+$/.test(url)) return 'titles.review';
    if (/^\/review\/lesson\/[^/]+$/.test(url)) return 'titles.reviewLesson';
    if (/^\/review\/(?:new|[^/]+)$/.test(url)) return 'titles.reviewEditor';
    return 'titles.notFound';
  }
}
