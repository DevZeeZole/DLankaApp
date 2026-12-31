import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SOLUTIONS } from '../../content/catalog';
import { TRADES } from '../../content/home';

/** The module each trade starts with. Its object stands beside the words. */
const FIRST = { retail: 'point-of-sale', manufacturing: 'production', distribution: 'sales', 'online-stores': 'e-commerce' } as const;

/** What hurts in each trade, and what we set up for it. */
@Component({
  selector: 'app-trades',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two">
      <div class="slot" [attr.data-form]="first()"></div>
      <div class="words">
        <h2>Four kinds of business, four places to start</h2>
        <p class="lead">Shops, factories, distributors and online stores lose time in different places. See what Biz360 can set up for each.</p>
        <div class="chips" role="group" aria-label="Industries">@for (item of trades; track item.slug) { <button type="button" [attr.aria-pressed]="at() === $index" (click)="at.set($index)">{{ item.name }}</button> }</div>
        <div class="panels" aria-live="polite">
          @for (item of trades; track item.slug) {
            @let trade = text[item.slug];
            <article class="pane" [class.shown]="at() === $index">
              <h3 class="large">{{ trade.hurts }}</h3>
              <p>What we set up</p>
              <ul class="checks">@for (part of trade.set; track part) { <li>{{ part }}</li> }</ul>
              <p>Where most start: <b>{{ trade.first }}</b></p>
              <p><a [routerLink]="'/solutions/' + item.slug">See a day in {{ item.name.toLowerCase() }}</a></p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .panels { display: grid; width: 100%; }
    article { grid-area: 1 / 1; display: grid; gap: 0.8rem; align-content: start; visibility: hidden; opacity: 0; transition: opacity 0.35s, visibility 0.35s; }
    .shown { visibility: visible; opacity: 1; }
    h3 { margin-bottom: 0.5rem; }
    article > p { color: var(--ink-soft); }
    b { color: #fff; }
    li { font-weight: 560; }
    a { color: #fff; font-weight: 640; }
  `,
})
export class Trades {
  protected readonly trades = SOLUTIONS;
  protected readonly text = TRADES;
  protected readonly at = signal(0);
  protected readonly first = computed(() => FIRST[SOLUTIONS[this.at()].slug]);
}
