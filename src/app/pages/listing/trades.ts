import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SOLUTIONS } from '../../content/catalog';
import { TRADES } from '../../content/home';
import { SOLUTION_FORM } from '../../core/scene/looks';
import { StageDirective } from '../../core/scene/stage';

/** What hurts in each trade, and what we set up for it. */
@Component({
  selector: 'app-trades',
  imports: [RouterLink, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="chapter" [appStage]="form()" stageName="Industries" stageLayout="ends">
      <div class="wrap">
        <h2>Four kinds of business, four places to start</h2>
        <p class="lead">Shops, factories, distributors and online stores lose time in different places. See what Biz360 can set up for each.</p>
        <div class="cols">
          <div class="pick" role="group" aria-label="Industries">@for (item of trades; track item.slug) { <button type="button" [attr.aria-pressed]="at() === $index" (click)="at.set($index)">{{ item.name }}</button> }</div>
          <div class="panels" aria-live="polite">
            @for (item of trades; track item.slug) {
              @let trade = text[item.slug];
              <article class="glass" [class.shown]="at() === $index">
                <h3>{{ trade.hurts }}</h3>
                <p>What we set up</p>
                <ul class="checks">@for (part of trade.set; track part) { <li>{{ part }}</li> }</ul>
                <p>Where most start: <b>{{ trade.first }}</b></p>
                <p><a [routerLink]="'/solutions/' + item.slug">See a day in {{ item.name.toLowerCase() }}</a></p>
              </article>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    h2 { max-width: 12ch; }
    .lead { max-width: 36ch; margin-top: 1rem; }
    .cols { display: grid; gap: 1.5rem 4rem; margin-top: 2rem; }
    .pick { display: grid; align-content: start; justify-items: start; }
    .pick button { min-height: 2.9rem; padding: 0.2rem 0; border: 0; border-bottom: 3px solid transparent; background: none; color: inherit; font: 450 clamp(1.2rem, 1rem + 0.8vw, 1.75rem) / 1.2 var(--font); font-stretch: 88%; text-align: left; cursor: pointer; transition: font-stretch 0.45s var(--ease); }
    .pick button:hover { font-stretch: 96%; }
    .pick [aria-pressed='true'] { border-color: var(--live); font-weight: 620; font-stretch: 114%; }
    .panels { display: grid; }
    article { grid-area: 1 / 1; display: grid; gap: 0.7rem; align-content: start; visibility: hidden; }
    .shown { visibility: visible; }
    h3 { margin-bottom: 0.6rem; font-size: clamp(1.3rem, 1.1rem + 0.8vw, 1.7rem); }
    a { color: var(--ink); }
    @media (min-width: 56.26rem) { .cols { grid-template-columns: minmax(12rem, auto) minmax(0, 27rem); justify-content: start; } }
    @media (max-width: 56.25rem) { .cols { margin-top: 34svh; } .pick { grid-template-columns: 1fr 1fr; gap: 0 1rem; } .pick button, .pick [aria-pressed='true'] { font-size: 1.1rem; font-stretch: 96%; } }
  `,
})
export class Trades {
  protected readonly trades = SOLUTIONS;
  protected readonly text = TRADES;
  protected readonly at = signal(0);
  protected readonly form = computed(() => SOLUTION_FORM[SOLUTIONS[this.at()].slug]);
}
