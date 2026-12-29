import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SolutionSlug } from '../content/catalog';
import { Fit } from './fit';

/** "A good fit if you…" as a section of a page. */
@Component({
  selector: 'app-fit-list',
  imports: [Fit],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="wrap section split"><div><h2>{{ heading() }}</h2></div><app-fit [kind]="kind()" [items]="items()" /></section>`,
  styles: `:host { display: block; --fit-size: var(--text-lg); }`,
})
export class FitList {
  readonly heading = input.required<string>();
  readonly items = input.required<readonly string[]>();
  readonly kind = input.required<SolutionSlug>();
}
