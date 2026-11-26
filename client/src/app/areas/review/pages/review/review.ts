import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-review',
  imports: [RouterLink, TranslocoDirective, ButtonModule],
  templateUrl: './review.html',
})
export class Review {}
