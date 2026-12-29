import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PaperContent } from '../content/modules';

/** An example business document (receipt, payslip, invoice…).  */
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
      @if (paper.note) { <p>{{ paper.note }}</p> }
    </figure>
  `,
  styles: `
    /* Always white, like paper. It prints as it comes into view. */
    :host { display: block; width: min(100%, 25rem); color-scheme: light; color: var(--ink); filter: drop-shadow(0 1.6rem 1.6rem #04203a40); }
    figure { padding: 1.7rem 1.6rem 2.2rem; background: #fff; font-size: 0.95rem; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 0.8rem), 90% 100%, 80% calc(100% - 0.8rem), 70% 100%, 60% calc(100% - 0.8rem), 50% 100%, 40% calc(100% - 0.8rem), 30% 100%, 20% calc(100% - 0.8rem), 10% 100%, 0 calc(100% - 0.8rem)); }
    figcaption, p { color: var(--ink-soft); font-size: 0.875rem; }
    dl { margin-block: 0.9rem; border-top: 1px dashed #7ea6c4; }
    dl div { display: flex; justify-content: space-between; gap: var(--space-2); padding-top: 0.7rem; }
    dd { text-align: right; white-space: nowrap; }
    .total { margin-top: 0.8rem; border-top: 1px dashed #7ea6c4; font-size: 1.35rem; font-weight: 640; font-stretch: 108%; letter-spacing: -0.02em; }
    @media (prefers-reduced-motion: no-preference) {
      @supports (animation-timeline: view()) { figure { animation: print linear both; animation-timeline: view(); animation-range: entry 20% cover 38%; } }
    }
    @keyframes print { from { transform: translateY(-45%); clip-path: polygon(0 45%, 100% 45%, 100% 45%, 90% 45%, 80% 45%, 70% 45%, 60% 45%, 50% 45%, 40% 45%, 30% 45%, 20% 45%, 10% 45%, 0 45%); } }
  `,
})
export class Paper {
  readonly content = input.required<PaperContent>();
}
