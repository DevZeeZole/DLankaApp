import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MODULES } from '../content/catalog';
import { FlowStep } from '../content/solutions';
import { play } from '../pages/home/story/play';

/** A day in steps. One step is open at a time: the module that does the work, and the record it leaves. */
@Component({
  selector: 'app-flow',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two">
      <div class="slot" [attr.data-form]="module().slug"><p class="caption">{{ step().record[1] }}<span>{{ step().record[0] }}</span></p></div>
      <div class="words">
        <h2>{{ heading() }}</h2>
        <ol>
          @for (step of steps(); track step.title) {
            <li><button type="button" [attr.aria-pressed]="$index === at()" (click)="choose($index)"><b>{{ step.title }}</b><span>{{ step.text }}</span><em>{{ step.record[1] }}</em></button></li>
          }
        </ol>
        <p><a [routerLink]="'/biz360/' + module().slug">See how {{ module().name.toLowerCase() }} works</a></p>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    ol { width: 100%; border-bottom: 1px solid var(--line); list-style: none; }
    li { border-top: 1px solid var(--line); }
    button { position: relative; display: grid; grid-template-columns: 1fr auto; gap: 0.15rem 1.5rem; width: 100%; padding: 1.05rem 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: padding 0.5s var(--ease); }
    button::before { content: ''; position: absolute; inset: -1px auto -1px 0; width: 4px; background: var(--live); scale: 1 0; transform-origin: top; transition: scale 0.5s var(--ease); }
    [aria-pressed='true'] { padding-left: 1.2rem; }
    [aria-pressed='true']::before { scale: 1; }
    b { font-size: 1.2rem; font-weight: 640; font-stretch: 104%; }
    button span { grid-column: 1; color: var(--ink-soft); }
    em { grid-area: 1 / 2 / 3 / 3; align-self: center; max-width: 8rem; color: var(--brand); font-style: normal; font-weight: 660; text-align: right; }
    a { font-weight: 640; }
  `,
})
export class Flow {
  readonly heading = input.required<string>();
  readonly steps = input.required<readonly FlowStep[]>();
  protected readonly at = signal(0);
  protected readonly step = computed(() => this.steps()[this.at()]);
  protected readonly module = computed(() => MODULES.find((item) => item.slug === this.step().module)!);
  private readonly stop = play(this.at, () => this.steps().length, 3800);

  protected choose(step: number): void {
    this.stop();
    this.at.set(step);
  }
}
