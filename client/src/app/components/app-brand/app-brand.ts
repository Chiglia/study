import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-brand',
  imports: [RouterLink],
  templateUrl: './app-brand.html',
})
export class AppBrand {
  readonly destination = input.required<string>();
  readonly label = input.required<string>();
}
