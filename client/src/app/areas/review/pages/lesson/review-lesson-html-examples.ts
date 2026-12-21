import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { HtmlExamplesBlock, htmlExampleCode } from '../../services/review-html-examples';

@Component({
  selector: 'app-review-lesson-html-examples',
  imports: [TranslocoDirective],
  templateUrl: './review-lesson-html-examples.html',
})
export class ReviewLessonHtmlExamples {
  readonly block = input.required<HtmlExamplesBlock>();
  readonly blockIndex = input.required<number>();
  readonly exampleCode = htmlExampleCode;
  exampleId(index: number): string {
    return `lesson-example-${this.blockIndex()}-${index}`;
  }
}
