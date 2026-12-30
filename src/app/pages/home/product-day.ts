import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MODULES, SOLUTIONS } from '../../content/catalog';
import { SOLUTION_CONTENT } from '../../content/solutions';
import { SITE } from '../../core/config/site.config';

/** Our own product, seen through one day in the visitor's trade. */
@Component({
  selector: 'app-product-day',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two">
      <div class="slot" data-form="ring"></div>
      <div class="words">
        <h2>{{ product }}, a product of our own</h2>
        <p class="lead">The till, stock, sales, production, payroll, accounts and online store in that story are one system. We plan, design and develop it ourselves. Not a shop? Pick your trade and see one day with it:</p>
        <div class="chips" role="group" aria-label="Industry">@for (item of trades; track item.slug) { <button type="button" [attr.aria-pressed]="trade() === item.slug" (click)="trade.set(item.slug)">{{ item.name }}</button> }</div>
        <ol aria-live="polite">@for (step of steps(); track step.title) { <li><b>{{ step.title }}</b><span>{{ step.text }}</span><em>{{ step.record[1] }}</em></li> }</ol>
        <ul class="marks">@for (item of modules; track item.slug) { <li><a [routerLink]="'/biz360/' + item.slug">{{ item.name }}</a></li> }</ul>
        <div class="actions"><a class="btn" routerLink="/biz360">Explore {{ product }}</a><a class="btn btn--quiet" routerLink="/solutions">See it by industry</a></div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    ol { width: 100%; border-bottom: 1px solid var(--line); list-style: none; }
    ol li { display: grid; grid-template-columns: 1fr auto; gap: 0.1rem 1.5rem; padding: 0.85rem 0; border-top: 1px solid var(--line); }
    b { font-weight: 640; }
    span { grid-column: 1; color: var(--ink-soft); }
    em { grid-area: 1 / 2 / 3 / 3; align-self: center; max-width: 8rem; color: var(--brand); font-style: normal; font-weight: 660; text-align: right; }
    .marks a { color: inherit; text-decoration: none; }
    .marks a:hover { text-decoration: underline; }
  `,
})
export class ProductDay {
  protected readonly product = SITE.product;
  protected readonly modules = MODULES;
  protected readonly trades = SOLUTIONS;
  protected readonly trade = signal(SOLUTIONS[0].slug as (typeof SOLUTIONS)[number]['slug']);
  protected readonly steps = computed(() => SOLUTION_CONTENT[this.trade()].steps);
}
