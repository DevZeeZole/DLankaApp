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
    <div class="chips" role="group" aria-label="Examples">@for (item of demos; track item.key) { <button type="button" [attr.aria-pressed]="chosen() === item.key" (click)="chosen.set(item.key)">{{ item.name }}</button> }</div>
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
    .chips { margin-bottom: 2rem; }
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
