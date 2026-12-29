import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/catalog';
import { DemoKey, PROBLEMS, Problem } from '../../content/home';
import { PlanStore, showPlanner } from '../../core/plan-store';

/** Eight sentences clients say, and our first answer to each. All answers are in the page, for search engines; one is shown. */
@Component({
  selector: 'app-problem-finder',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="says" role="group" aria-label="Problems">
      @for (item of problems; track item.id) { <button type="button" [attr.aria-pressed]="at() === $index" (click)="at.set($index)">{{ item.say }}</button> }
    </div>
    <div class="answers" aria-live="polite">
      @for (item of problems; track item.id) {
        <article [class.shown]="at() === $index">
          <p class="soft">What we would build</p>
          <h3 class="large">{{ item.build }}</h3>
          <div class="cols">
            <div><h4>What it includes</h4><ul class="checks">@for (text of item.includes; track text) { <li>{{ text }}</li> }</ul></div>
            <div>
              <h4>How it would start</h4>
              <ol>@for (text of item.first; track text) { <li>{{ text }}</li> }</ol>
              <h4>What we need from you</h4>
              <ul class="checks">@for (text of item.need; track text) { <li>{{ text }}</li> }</ul>
            </div>
          </div>
          <p class="actions">
            <button type="button" class="btn" (click)="plan(item.id)">Put this in my brief</button>
            <button type="button" class="btn btn--quiet" (click)="example.emit(item.demo)">Try an example</button>
          </p>
          <p class="used">Services used: @for (service of used(item); track service.slug) { <a [routerLink]="'/services/' + service.slug">{{ service.name }}</a>@if (!$last) {<span>, </span>} }</p>
        </article>
      }
    </div>
  `,
  styles: `
    :host { display: grid; gap: 2rem clamp(2rem, 5vw, 5rem); }
    .says { display: grid; align-content: start; }
    .says button { position: relative; min-height: 3.4rem; padding: 0.6rem 0; border: 0; border-top: 1px solid var(--line); background: none; color: inherit; font: 480 clamp(1.1rem, 1rem + 0.4vw, 1.35rem) / 1.2 var(--font); font-stretch: 92%; text-align: left; cursor: pointer; transition: font-stretch 0.45s var(--ease), padding 0.45s var(--ease); }
    .says button::before { content: ''; position: absolute; inset: -1px 0 auto; height: 3px; background: var(--live); transform: scaleX(0); transform-origin: left; transition: transform 0.5s var(--ease); }
    .says button:hover::before, .says [aria-pressed='true']::before { transform: none; }
    .says [aria-pressed='true'] { padding-left: 0.8rem; font-weight: 640; font-stretch: 104%; }
    /* All answers share one place, so the page below never jumps. */
    .answers { display: grid; color-scheme: dark; border-radius: 4px 3rem 4px 3rem; background: #072341; color: var(--ink); }
    article { grid-area: 1 / 1; display: grid; gap: 1.3rem; align-content: start; padding: clamp(1.3rem, 3vw, 2.8rem); visibility: hidden; }
    article.shown { visibility: visible; }
    .soft, .used { color: var(--ink-soft); font-size: 0.95rem; }
    .large { max-width: 24ch; }
    h4 { margin: 0 0 0.5rem; font-size: 1rem; font-weight: 650; }
    .cols { display: grid; gap: 1.4rem 2.4rem; }
    ol { display: grid; gap: 0.5rem; margin-bottom: 1.4rem; padding-left: 1.3rem; line-height: 1.4; }
    @media (min-width: 42.5rem) { .cols { grid-template-columns: 1fr 1fr; } }
    @media (min-width: 56.26rem) { :host { grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); } }
    @media (prefers-reduced-motion: no-preference) { .shown { animation: answer 0.6s var(--ease); } }
    @keyframes answer { from { transform: translateX(2rem); } }
  `,
})
export class ProblemFinder {
  readonly example = output<DemoKey>();
  protected readonly problems = PROBLEMS;
  protected readonly at = signal(0);
  private readonly store = inject(PlanStore);

  protected used(problem: Problem) {
    return SERVICES.filter((service) => problem.services.includes(service.slug));
  }
  protected plan(id: string): void {
    this.store.addProblem(id);
    showPlanner();
  }
}
