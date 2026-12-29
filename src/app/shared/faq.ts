import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Pair } from '../content/home';

/** Questions that open and close. Works without scripts. */
@Component({
  selector: 'app-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (item of items(); track item[0]) { <details [open]="$first"><summary>{{ item[0] }}</summary><p>{{ item[1] }}</p></details> }`,
  styles: `
    :host { display: block; }
    details { border-top: 1px solid var(--line); }
    details:last-of-type { border-bottom: 1px solid var(--line); }
    summary { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3.7rem; padding: 0.6rem 0; font-size: 1.15rem; font-weight: 600; line-height: 1.3; cursor: pointer; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary::after { content: ''; flex: none; width: 0.6rem; height: 0.6rem; margin-right: 0.3rem; border: solid var(--live-ink); border-width: 0 2.5px 2.5px 0; rotate: 45deg; transition: rotate 0.3s; }
    [open] > summary::after { rotate: 225deg; }
    p { max-width: 62ch; padding-bottom: 1.3rem; color: var(--ink-soft); }
  `,
})
export class Faq {
  readonly items = input.required<readonly Pair[]>();
}
