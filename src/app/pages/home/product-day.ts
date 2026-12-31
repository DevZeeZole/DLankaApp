import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MODULES, SOLUTIONS } from '../../content/catalog';
import { DAYS } from '../../content/story';
import { SITE } from '../../core/config/site.config';
import { CIRCLE_CHANGED } from './story/circle';
import { play } from './story/play';
import { wheel } from './story/wheel';

/** Our own product, seen through one day in the visitor's trade. Each step turns the ring to the module that does the work. */
@Component({
  selector: 'app-product-day',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two">
      <div class="slot" data-form="ring">
        <ul>@for (item of modules; track item.slug) { <li [attr.data-part]="$index" [class.on]="$index === front()"><button type="button" [attr.aria-pressed]="$index === front()" (click)="turn($index)">{{ item.name }}</button></li> }</ul>
        @let module = modules[front()];
        <p class="what">{{ module.summary }} <a [routerLink]="'/biz360/' + module.slug">See {{ module.name }}</a></p>
      </div>
      <div class="words">
        <h2>One day with {{ product }}</h2>
        <p class="lead">Seven modules, one system. We plan, design and develop it ourselves. Pick your trade and follow its day around the ring.</p>
        <div class="chips" role="group" aria-label="Industry">@for (item of trades; track item.slug) { <button type="button" [attr.aria-pressed]="trade() === item.slug" (click)="pick(item.slug)">{{ item.name }}</button> }</div>
        <ol>@for (step of steps(); track step.title) { <li><button type="button" [attr.aria-pressed]="$index === at()" (click)="choose($index)"><b>{{ step.title }}</b><span>{{ step.text }}</span><em>{{ step.record[1] }}</em></button></li> }</ol>
        <div class="actions"><a class="btn" routerLink="/biz360">Explore {{ product }}</a><a class="btn btn--quiet" routerLink="/solutions">See it by industry</a></div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    ol { width: 100%; border-bottom: 1px solid var(--line); list-style: none; }
    ol li { border-top: 1px solid var(--line); }
    ol button { position: relative; display: grid; grid-template-columns: 1fr auto; gap: 0.1rem 1.5rem; width: 100%; padding: 0.85rem 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: padding 0.5s var(--ease); }
    ol button::before { content: ''; position: absolute; inset: -1px auto -1px 0; width: 4px; background: var(--live); scale: 1 0; transform-origin: top; transition: scale 0.5s var(--ease); }
    ol [aria-pressed='true'] { padding-left: 1.2rem; }
    ol [aria-pressed='true']::before { scale: 1; }
    b { font-weight: 640; }
    span { grid-column: 1; color: var(--ink-soft); }
    em { grid-area: 1 / 2 / 3 / 3; align-self: center; max-width: 8rem; color: var(--brand); font-style: normal; font-weight: 660; text-align: right; }

    /* Without the picture the names are a plain list. With it, each stands at its part of the ring. */
    .slot ul { position: absolute; inset: 0; display: flex; flex-wrap: wrap; place-content: center; gap: 0.6rem; list-style: none; }
    .slot button { padding: 0.5rem 0.9rem; border: 1.5px solid #b9caf5; border-radius: 4px 0.9rem 4px 0.9rem; background: #fff; color: var(--ink); font: 600 1rem var(--font); white-space: nowrap; cursor: pointer; transition: background 0.4s, border-color 0.4s, color 0.4s; }
    .slot button:hover { border-color: var(--live); }
    .slot .on button { border-color: var(--live); background: var(--live); color: #fff; }
    .what { position: absolute; inset: auto 0 0; max-width: 30rem; margin-inline: auto; color: var(--ink-soft); text-align: center; text-wrap: balance; }
    .what a { font-weight: 640; white-space: nowrap; }
    :host-context(.gl) .slot ul { inset: 0; display: block; }
    :host-context(.gl) .slot li { position: absolute; left: 0; top: 0; }
    @media (min-width: 900px) and (max-width: 1280px) { .slot button { padding: 0.35rem 0.6rem; font-size: 0.86rem; } }
    @media (max-width: 899px) {
      :host-context(.gl) .slot li { visibility: hidden; opacity: 0; transition: opacity 0.4s, visibility 0.4s; }
      :host-context(.gl) .slot .on { visibility: visible; opacity: 1; }
    }
  `,
})
export class ProductDay {
  protected readonly product = SITE.product;
  protected readonly modules = MODULES;
  protected readonly trades = SOLUTIONS;
  protected readonly trade = signal(SOLUTIONS[0].slug as (typeof SOLUTIONS)[number]['slug']);
  protected readonly steps = computed(() => DAYS[this.trade()]);
  protected readonly at = signal(0);
  /** The module at work, in the order of the list. */
  protected readonly front = computed(() => this.touched() ?? MODULES.findIndex((item) => item.slug === this.steps()[this.at()].module));
  /** A module the visitor turned to the front, when this day does not pass it. */
  private readonly touched = signal<number | null>(null);
  private readonly stop = play(this.at, () => this.steps().length, 3600);

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    effect(() => {
      wheel.part = this.front();
      if (browser) dispatchEvent(new Event(CIRCLE_CHANGED));
    });
  }

  protected pick(trade: (typeof SOLUTIONS)[number]['slug']): void {
    this.touched.set(null);
    this.at.set(0);
    this.trade.set(trade);
  }
  protected choose(step: number): void {
    this.stop();
    this.touched.set(null);
    this.at.set(step);
  }
  /** Shows the step that uses the module, if this day has one. */
  protected turn(part: number): void {
    const step = this.steps().findIndex((item) => item.module === MODULES[part].slug);
    if (step >= 0) return this.choose(step);
    this.stop();
    this.touched.set(part);
    this.at.set(-1);
  }
}
