import { formatNumber } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { UiFrame } from '../ui-frame';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
/** Example figures. Sales in thousands of rupees. */
const PLACES = [
  { name: 'Main branch', sales: [61, 58, 72, 69, 94, 128, 87], orders: [44, 41, 52, 49, 66, 88, 61] },
  { name: 'Second branch', sales: [38, 41, 36, 47, 58, 74, 49], orders: [27, 30, 25, 33, 40, 52, 35] },
  { name: 'Online store', sales: [22, 19, 27, 31, 35, 42, 51], orders: [14, 12, 17, 20, 22, 27, 33] },
];

/** A week of sales by branch. */
@Component({
  selector: 'app-dashboard-demo',
  imports: [UiFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-ui class="wide" name="This week" note="Example data">
      <div class="filters">
        <div class="chips" role="group" aria-label="Place">@for (name of names; track name) { <button type="button" [attr.aria-pressed]="place() === name" (click)="place.set(name)">{{ name }}</button> }</div>
        <div class="chips" role="group" aria-label="Measure">
          <button type="button" [attr.aria-pressed]="measure() === 'sales'" (click)="measure.set('sales')">Sales</button>
          <button type="button" [attr.aria-pressed]="measure() === 'orders'" (click)="measure.set('orders')">Orders</button>
        </div>
      </div>
      <div class="cols">
        <div class="words">
          <p>{{ place() === 'All' ? 'All places' : place() }}, seven days</p>
          <p class="big">{{ show(sum()) }}</p>
          <p role="status">{{ days[day()] }}: <b>{{ show(row()[day()]) }}</b></p>
          <p class="msg">{{ days[best()] }} is the strongest day, with {{ share() }}% of the week. Have enough people and stock ready the evening before.</p>
        </div>
        <div class="bars" role="group" [attr.aria-label]="(measure() === 'sales' ? 'Sales' : 'Orders') + ' by day'">
          @for (value of row(); track $index) {
            <button type="button" [attr.aria-label]="days[$index] + ', ' + show(value)" [attr.aria-pressed]="day() === $index" (click)="day.set($index)" (pointerenter)="day.set($index)"><i [style.height.%]="(value / row()[best()]) * 100"></i><span>{{ days[$index] }}</span></button>
          }
        </div>
      </div>
    </app-ui>
  `,
  styles: `
    .filters { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.7rem; }
    .words { display: grid; gap: 0.5rem; align-content: start; }
    .words .big { font-size: 2.2rem; }
    .bars { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0.5rem; height: 15rem; }
    .bars button { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0.4rem; height: 100%; padding: 0; border: 0; background: none; color: var(--ink-soft); font: inherit; font-size: 0.9rem; cursor: pointer; }
    .bars i { flex-shrink: 1; width: min(100%, 2.4rem); border-radius: 4px 4px 0 0; background: #8dc3e2; transition: height 0.5s var(--ease), background 0.2s; }
    .bars [aria-pressed='true'] { color: var(--ink); font-weight: 650; }
    .bars [aria-pressed='true'] i { background: #0b4f86; }
  `,
})
export class DashboardDemo {
  protected readonly days = DAYS;
  protected readonly names = ['All', ...PLACES.map((place) => place.name)];
  protected readonly place = signal('All');
  protected readonly measure = signal<'sales' | 'orders'>('sales');
  protected readonly day = signal(5);
  protected readonly row = computed(() => {
    const places = PLACES.filter((place) => this.place() === 'All' || place.name === this.place());
    return DAYS.map((_, i) => places.reduce((sum, place) => sum + place[this.measure()][i], 0));
  });
  protected readonly sum = computed(() => this.row().reduce((a, b) => a + b, 0));
  protected readonly best = computed(() => this.row().indexOf(Math.max(...this.row())));
  protected readonly share = computed(() => Math.round((this.row()[this.best()] / this.sum()) * 100));

  protected show(value: number): string {
    return this.measure() === 'sales' ? `LKR ${formatNumber(value * 1000, 'en')}` : `${formatNumber(value, 'en')} orders`;
  }
}
