import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/catalog';
import { DEMOS, DemoKey } from '../../content/home';
import { Demo } from '../../shared/demos/demo';

/** The five working examples, one at a time. */
@Component({
  selector: 'app-examples',
  imports: [RouterLink, Demo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let demo = shown();
    <div class="tabs" role="group" aria-label="Examples">@for (item of demos; track item.key) { <button type="button" [attr.aria-pressed]="chosen() === item.key" (click)="chosen.set(item.key)">{{ item.name }}</button> }</div>
    <div class="lab">
      <div class="text">
        <h3 class="large">{{ demo.head }}</h3>
        <p>{{ demo.text }}</p>
        <p class="soft">{{ demo.real }}</p>
        @if (service(); as item) { <p><a [routerLink]="'/services/' + item.slug">{{ item.name }}</a></p> }
      </div>
      <app-demo [key]="demo.key" />
    </div>
  `,
  styles: `
    .tabs { display: flex; flex-wrap: wrap; gap: 0 1.8rem; margin-bottom: 1.8rem; border-bottom: 1px solid var(--line); }
    .tabs button { min-height: 3rem; margin-bottom: -2px; padding: 0.8rem 0; border: 0; border-bottom: 3px solid transparent; background: none; color: inherit; font: 560 1.1rem var(--font); cursor: pointer; }
    .tabs button:hover { border-color: var(--line); }
    .tabs [aria-pressed='true'] { border-color: var(--live); font-weight: 680; }
    .lab { display: grid; gap: 2rem clamp(2rem, 5vw, 5rem); }
    .text { display: grid; gap: 1rem; align-content: start; }
    .soft { color: var(--ink-soft); font-size: 0.95rem; }
    @media (min-width: 56.26rem) { .lab { grid-template-columns: minmax(0, 1fr) minmax(0, 2.3fr); } app-demo { min-height: 27rem; } }
  `,
})
export class Examples {
  readonly chosen = model.required<DemoKey>();
  protected readonly demos = DEMOS;
  protected readonly shown = computed(() => DEMOS.find((demo) => demo.key === this.chosen())!);
  protected readonly service = computed(() => SERVICES.find((service) => service.slug === this.shown().service));
}
