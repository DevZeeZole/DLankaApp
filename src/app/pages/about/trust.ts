import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TRUST } from '../../content/home';

/** What a visitor can check: measured scores, how this website is protected, and what we build with. */
@Component({
  selector: 'app-trust',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap section">
      <h2>Judge us by what you can check</h2>
      <ul class="scores">@for (score of trust.scores; track score[1]) { <li><b>{{ score[0] }}</b><h3>{{ score[1] }}</h3><p>{{ score[2] }}</p></li> }</ul>
      <p class="hint">{{ trust.note }}</p>
      <div class="split facts">
        <ul class="ledger">@for (item of trust.promises; track item[0]) { <li><h3>{{ item[0] }}</h3><p>{{ item[1] }}</p></li> }</ul>
        <div>
          <h3>What we build software with</h3>
          <dl>@for (item of trust.tech; track item[0]) { <div><dt>{{ item[0] }}</dt><dd>{{ item[1] }}</dd></div> }</dl>
        </div>
      </div>
    </section>
  `,
  styles: `
    .scores { display: grid; gap: 1.5rem; margin: 2.5rem 0 1rem; list-style: none; }
    .scores b { display: block; font-size: clamp(4rem, 9vw, 9rem); font-weight: 560; font-stretch: 112%; line-height: 0.95; letter-spacing: -0.05em; }
    .scores p, dt { color: var(--ink-soft); }
    .facts { margin-top: var(--space-4); }
    dl div { padding: 0.8rem 0; border-top: 1px solid var(--line); }
    dt { font-size: var(--text-sm); }
    dd { font-weight: 560; }
    @media (min-width: 47.5rem) { .scores { grid-template-columns: repeat(3, 1fr); } }
  `,
})
export class Trust {
  protected readonly trust = TRUST;
}
