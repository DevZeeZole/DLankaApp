import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, input, linkedSignal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/catalog';
import { DEMOS, GOALS, PROBLEMS } from '../../content/home';
import { PlanStore } from '../../core/plan-store';
import { StageDirective } from '../../core/scene/stage';
import { Demo } from '../../shared/demos/demo';
import { IndexLinks } from '../../shared/index-links';
import { ProblemFinder } from './problem-finder';

/**
 * On the Capabilities page: one question, and then only what fits the answer.
 * The goal is part of the address (/services?goal=idea#answer), so it can be shared and the Back button works.
 */
@Component({
  selector: 'app-journey',
  imports: [RouterLink, Demo, IndexLinks, ProblemFinder, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [appStage]="form()" stageName="Start" stageLayout="list" id="goals" class="head">
      <div class="words">
        <h2>What do you want to achieve?</h2>
        <p class="lead">Pick one. We show you only what fits.</p>
        <app-index-links [items]="goals" (point)="pointed.set($event)" (picked)="again($event)" />
      </div>
    </section>

    @let now = goal();
    <section class="band" id="answer" tabindex="-1" [attr.aria-label]="now.name">
      <div class="wrap section">
        <div class="intro">
          <h2>{{ now.title }}</h2>
          <div><p class="lead">{{ now.lead }}</p><p><button type="button" class="other" (click)="back()">Choose another goal</button></p></div>
        </div>
        <app-problem-finder [goal]="now.slug" [(chosen)]="problem" />

        <h3 class="large">Services that do this</h3>
        <ul class="services">
          @for (service of services(); track service.slug) { <li><a [routerLink]="'/services/' + service.slug"><b>{{ service.name }}</b><span>{{ service.summary }}</span></a></li> }
        </ul>

        @let example = demo();
        <div class="example">
          <div><h3 class="large">Try one: {{ example.name.toLowerCase() }}</h3><p>{{ example.text }}</p><p class="hint">{{ example.real }}</p></div>
          <app-demo [key]="example.key" />
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    #answer { outline: none; }
    .words h2 { max-width: 13ch; }
    .intro > div { display: grid; gap: 0.6rem; }
    .other { min-height: 2.75rem; padding: 0; border: 0; background: none; color: var(--brand); font: 620 1rem var(--font); text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
    .services { display: grid; gap: 0 2rem; margin-top: 1.2rem; list-style: none; }
    app-problem-finder + .large, .example { margin-top: clamp(2.5rem, 5vw, 4.5rem); }
    li a { position: relative; display: grid; gap: 0.2rem; height: 100%; padding: 1rem 0; align-content: start; border-top: 1px solid var(--line); color: var(--ink); line-height: 1.35; text-decoration: none; }
    li a::before { content: ''; position: absolute; inset: -1px 0 auto; height: 3px; background: var(--live); transform: scaleX(0); transform-origin: left; transition: transform 0.5s var(--ease); }
    li a:hover::before, li a:focus-visible::before { transform: none; }
    b { font-size: 1.2rem; font-weight: 600; }
    span { color: var(--ink-soft); }
    .example { display: grid; gap: 1.5rem clamp(2rem, 5vw, 5rem); }
    .example > div { display: grid; gap: 0.8rem; align-content: start; }
    @media (min-width: 40rem) { .services { grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); } }
    @media (min-width: 56.26rem) { .example { grid-template-columns: minmax(0, 1fr) minmax(0, 2.3fr); } app-demo { min-height: 24rem; } }
  `,
})
export class Journey {
  /** From the address: the goal the visitor chose. */
  readonly choice = input<string>();

  private readonly store = inject(PlanStore);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly goals = GOALS.map(({ slug, name, summary }) => ({ slug, name, summary, link: '/services', query: { goal: slug }, fragment: 'answer' }));
  /** The choice, or the one made earlier in this visit, or the first goal as an example. */
  private readonly index = computed(() => Math.max(0, GOALS.findIndex((goal) => goal.slug === (this.choice() || this.store.value().goal))));
  protected readonly goal = computed(() => GOALS[this.index()]);
  protected readonly pointed = linkedSignal(() => this.index());
  protected readonly form = computed(() => GOALS[this.pointed()].form);
  protected readonly problem = linkedSignal(() => PROBLEMS.find((problem) => problem.goal === this.goal().slug)!.id);
  protected readonly services = computed(() => this.goal().services.flatMap((slug) => SERVICES.find((service) => service.slug === slug) ?? []));
  /** The example of the problem, or else of the goal. */
  protected readonly demo = computed(() => {
    const key = PROBLEMS.find((problem) => problem.id === this.problem())?.demo ?? this.goal().demo;
    return DEMOS.find((demo) => demo.key === key)!;
  });

  constructor() {
    effect(() => {
      const chosen = GOALS.find((goal) => goal.slug === this.choice());
      if (chosen && this.browser) untracked(() => { this.store.setGoal(chosen.slug); this.show('answer', 60); });
    });
  }

  /** The same goal a second time changes no address. */
  protected again(index: number): void {
    if (GOALS[index].slug === this.choice()) this.show('answer', 60);
  }
  protected back(): void { this.show('goals'); }

  /** The keyboard follows. The delay lets the router finish its own scrolling. */
  private show(id: string, delay = 0): void {
    setTimeout(() => {
      const place = document.getElementById(id);
      place?.scrollIntoView();
      if (id === 'answer') place?.focus({ preventScroll: true });
      else place?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    }, delay);
  }
}
