import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, model, signal } from '@angular/core';
import { RELAY } from '../../content/home';
import { UiFrame } from '../../shared/ui-frame';

const PRICE = 1250;
const STOCK = 12;

/** One order that travels through four products. The page shows the shape of the product behind it. */
@Component({
  selector: 'app-relay',
  imports: [DecimalPipe, UiFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './relay.html',
  styleUrl: './relay.scss',
})
export class Relay {
  readonly at = model.required<number>();
  protected readonly steps = RELAY;
  protected readonly count = signal(2);
  protected readonly total = computed(() => this.count() * PRICE);
  protected readonly left = computed(() => STOCK - this.count());
  protected readonly day = computed(() => 38400 + this.total());
  protected readonly bars = [34, 52, 40, 66, 58, 78, 92];
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected change(by: number): void {
    this.count.update((count) => Math.max(1, Math.min(9, count + by)));
  }

  protected next(): void {
    this.at.update((at) => (at + 1) % RELAY.length);
    // The next interface has a button of its own. The keyboard follows.
    setTimeout(() => this.element.querySelector<HTMLElement>('.next')?.focus({ preventScroll: true }));
  }
}
