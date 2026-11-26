import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LanguageService } from '../../services/language-service';
import { ThemeService } from '../../services/theme-service';

@Component({
  selector: 'app-theme-language-controls',
  imports: [TranslocoDirective],
  templateUrl: './theme-language-controls.html',
})
export class ThemeLanguageControls {
  readonly language = inject(LanguageService);
  readonly theme = inject(ThemeService);

  toggleLanguage(): void {
    this.language.setLanguage(this.language.currentLang === 'it' ? 'en' : 'it');
  }
}
