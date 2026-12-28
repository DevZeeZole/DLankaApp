import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PaperContent } from '../content/modules';

/** An example business document (receipt, payslip, invoice…). It runs off the bottom of its section. */
@Component({
  selector: 'app-paper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let paper = content();
    <figure>
      <figcaption>{{ paper.label }}</figcaption>
      <dl>
        @for (row of paper.rows; track row[0]) {
          <div><dt>{{ row[0] }}</dt><dd>{{ row[1] }}</dd></div>
        }
        <div class="total"><dt>{{ paper.total[0] }}</dt><dd>{{ paper.total[1] }}</dd></div>
      </dl>
      <p>{{ paper.note }}</p>
    </figure>
  `,
  styles: `
    /* Always white, like paper. */
    :host { display: block; align-self: end; justify-self: center; width: min(100%, 25rem); color-scheme: light; color: var(--ink); }
    figure {
      margin: 0; padding: var(--space-3) var(--space-3) var(--space-3);
      background: #fff; border: 1px solid var(--line); border-bottom: 0; border-radius: 1rem 1rem 0 0;
      box-shadow: 0 -0.5rem 2.5rem -0.8rem #14256b40; font-size: 0.95rem; font-variant-numeric: tabular-nums;
    }
    figcaption, p { color: var(--ink-soft); font-size: 0.875rem; }
    dl { margin-block: 0.75rem; border-top: 1px dashed #aab6dc; }
    dl div { display: flex; justify-content: space-between; gap: var(--space-2); padding-top: 0.6rem; }
    dd { text-align: right; white-space: nowrap; }
    .total { margin-top: 0.75rem; border-top: 1px dashed #aab6dc; font: 800 1.3rem / 1.3 var(--font); letter-spacing: -0.03em; }
  `,
})
export class Paper {
  readonly content = input.required<PaperContent>();
}
