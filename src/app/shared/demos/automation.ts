import { DecimalPipe, formatNumber } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, computed, signal } from '@angular/core';
import { UiFrame } from '../ui-frame';

const APPROVAL = 3;

/** An order that runs by itself, and stops for a manager when it is above the limit. */
@Component({
  selector: 'app-automation-demo',
  imports: [DecimalPipe, UiFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-ui class="wide" name="From order to delivery" note="Example flow">
      <div class="cols">
        <div class="controls">
          <label for="demo-value">Order value <output>LKR {{ value() | number }}</output></label>
          <input #worth id="demo-value" type="range" min="5000" max="120000" step="1000" [value]="value()" (input)="value.set(+worth.value); reset()" />
          <label for="demo-limit">Ask a manager above <output>LKR {{ limit() | number }}</output></label>
          <input #most id="demo-limit" type="range" min="10000" max="100000" step="5000" [value]="limit()" (input)="limit.set(+most.value); reset()" />
          <p class="tally"><b>{{ finished() ? (big() ? 1 : 0) : '…' }}</b> times a person had to act<br /><span class="soft">By hand: one person, six steps</span></p>
          <button type="button" class="btn" [attr.aria-disabled]="running()" (click)="press()">{{ waiting() ? 'Approve as manager' : finished() ? 'Run it again' : 'Run the order' }}</button>
        </div>
        <ol>
          @for (step of steps(); track $index) { <li [class.done]="$index < at()" [class.now]="$index === at()"><b>{{ step[0] }}</b><span class="soft">{{ step[1] }}</span></li> }
        </ol>
      </div>
      <p class="visually-hidden" role="status">{{ waiting() ? 'Waiting for a manager' : finished() ? 'Finished' : '' }}</p>
    </app-ui>
  `,
  styles: `
    .controls { display: grid; gap: 0.7rem; align-content: start; justify-items: start; }
    label { display: flex; justify-content: space-between; gap: 1rem; width: 100%; font-weight: 600; }
    input { width: 100%; height: 2.75rem; margin: 0; accent-color: #0b4f86; }
    .tally b { font-size: 1.7rem; }
    ol { list-style: none; }
    li { position: relative; display: grid; padding: 0.45rem 0 0.75rem 2rem; }
    li::before { content: ''; position: absolute; z-index: 1; left: 0.15rem; top: 0.75rem; width: 0.85rem; height: 0.85rem; border: 2px solid #0b4f86; border-radius: 50%; background: #fbfdff; transition: background 0.3s, scale 0.4s var(--ease); }
    li:not(:last-child)::after { content: ''; position: absolute; left: 0.52rem; top: 1.4rem; bottom: -0.8rem; width: 2px; background: #0b4f8659; }
    span { font-size: 0.93rem; }
    .done::before { background: #0b4f86; }
    .now::before { border-color: var(--live); background: var(--live); scale: 1.3; }
  `,
})
export class AutomationDemo implements OnDestroy {
  protected readonly value = signal(42000);
  protected readonly limit = signal(50000);
  protected readonly big = computed(() => this.value() > this.limit());
  protected readonly steps = computed((): (readonly [string, string])[] => {
    const limit = formatNumber(this.limit(), 'en'), value = formatNumber(this.value(), 'en');
    return [
      ['Order arrives by email', 'Read and checked for missing details'],
      ['Customer found', 'Credit limit and address are fine'],
      ['Stock reserved', '24 items held in the main branch'],
      this.big() ? ['Manager approves', `Above ${limit}, so a person decides`] : ['No approval needed', `Not above ${limit}`],
      ['Invoice sent', `LKR ${value}, to the customer and to accounts`],
      ['Driver told', 'The delivery is on tomorrow’s route'],
    ];
  });
  /** The step being done. -1 before the start, 6 at the end. */
  protected readonly at = signal(-1);
  protected readonly waiting = signal(false);
  protected readonly finished = computed(() => this.at() >= 6);
  protected readonly running = computed(() => this.at() >= 0 && !this.finished() && !this.waiting());
  private timer?: ReturnType<typeof setTimeout>;

  protected press(): void {
    if (this.running()) return;
    if (!this.waiting()) this.at.set(-1);
    this.waiting.set(false);
    this.step();
  }
  protected reset(): void {
    clearTimeout(this.timer);
    this.waiting.set(false);
    this.at.set(-1);
  }
  private step(): void {
    this.at.update((at) => at + 1);
    if (this.at() === APPROVAL && this.big()) return this.waiting.set(true);
    if (!this.finished()) this.timer = setTimeout(() => this.step(), 520);
  }
  ngOnDestroy(): void { clearTimeout(this.timer); }
}
