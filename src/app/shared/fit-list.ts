import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from './icon';

/** Short list that helps a visitor decide whether a page is about them. */
@Component({
  selector: 'app-fit-list',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap section split">
      <div><h2>{{ heading() }}</h2></div>
      <ul>
        @for (item of items(); track item) { <li><app-icon name="check" />{{ item }}</li> }
      </ul>
    </section>
  `,
  styles: `
    ul { display: grid; gap: 0.75rem; list-style: none; font-size: var(--text-lg); }
    li { display: flex; gap: 0.9rem; align-items: center; padding: 1rem 1.25rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); font-weight: 600; line-height: 1.4; }
    app-icon { padding: 0.35rem; width: 2rem; height: 2rem; border-radius: 50%; background: var(--fill); color: #fff; }
  `,
})
export class FitList {
  readonly heading = input.required<string>();
  readonly items = input.required<readonly string[]>();
}
