import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { COST_FACTORS, COST_SIZES } from '../../content/home';

const BARS = 32;
const HEAVIEST = COST_FACTORS.reduce((sum, factor) => sum + factor[2], 0);

/** Switches that show which way the size of a software project moves. A direction, not a price. */
@Component({
  selector: 'app-cost',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="factors" role="group" aria-label="What you need">
      @for (factor of factors; track factor[0]) { <button type="button" [attr.aria-pressed]="on().has($index)" (click)="toggle($index)"><b>{{ factor[0] }}</b><span>{{ factor[1] }}</span></button> }
    </div>
    <div class="size pane" aria-live="polite">
      <div class="scale" aria-hidden="true">@for (bar of bars; track bar) { <i [style.height.%]="24 + bar * 2.4" [class.on]="bar < reach()"></i> }</div>
      <h3 class="large">{{ size().name }}</h3>
      <p>{{ size().advice }}</p>
    </div>
  `,
  styles: `
    :host { display: grid; gap: 2rem clamp(2rem, 5vw, 5rem); }
    .factors { display: grid; gap: 0.6rem; }
    button { display: grid; gap: 0.2rem; align-content: start; padding: 1rem 1.1rem; border: 1.5px solid color-mix(in srgb, var(--ink) 28%, transparent); border-radius: 4px 1.2rem 4px 1.2rem; background: #fff; color: inherit; font: inherit; line-height: 1.35; text-align: left; cursor: pointer; transition: background 0.25s, color 0.25s, border-radius 0.4s var(--ease); }
    button:hover { border-color: var(--ink); }
    button span { color: var(--ink-soft); font-size: 0.95rem; }
    [aria-pressed='true'] { border-color: #2459eb; border-radius: 1.2rem 4px 1.2rem 4px; background: #2459eb; color: #fff; }
    [aria-pressed='true'] span { color: #e6edff; }
    .size { display: grid; gap: 0.8rem; align-content: end; }
    .size p { min-height: 4.7em; }
    .scale { display: flex; align-items: end; gap: 4px; height: 11rem; }
    i { flex: 1; background: #c9d9ff; transition: background 0.4s; }
    .scale i:not(.on) { background: #ffffff2b; }
    .on { background: #7fa6ff; }
    @media (min-width: 40rem) { .factors { grid-template-columns: 1fr 1fr; } }
    @media (min-width: 56.26rem) { :host { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); } }
  `,
})
export class Cost {
  protected readonly factors = COST_FACTORS;
  protected readonly bars = Array.from({ length: BARS }, (_, i) => i);
  protected readonly on = signal<ReadonlySet<number>>(new Set([0]));
  private readonly weight = computed(() => [...this.on()].reduce((sum, index) => sum + COST_FACTORS[index][2], 0));
  protected readonly reach = computed(() => 3 + ((BARS - 3) * this.weight()) / HEAVIEST);
  protected readonly size = computed(() => COST_SIZES.filter((size) => size.from <= this.weight()).at(-1)!);

  protected toggle(index: number): void {
    const on = new Set(this.on());
    if (!on.delete(index)) on.add(index);
    this.on.set(on);
  }
}
