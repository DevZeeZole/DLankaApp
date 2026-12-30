import { Injectable, computed, inject, signal } from '@angular/core';
import { PlanStore } from '../../../core/plan-store';

export type Thing = 'basket' | 'mug';
export const THINGS: readonly { key: Thing; name: string; price: number }[] = [
  { key: 'basket', name: 'Reed basket', price: 2600 },
  { key: 'mug', name: 'Clay mug', price: 1250 },
];
/** Mugs the hotel wants. */
export const WANTED = 60;

/** The shop of the story is one small working system: the till, the web shop, the hotel order and the workshop share a shelf. */
@Injectable()
export class Shelf {
  readonly name = inject(PlanStore).businessName;
  readonly left = signal<Record<Thing, number>>({ basket: 8, mug: 12 });
  private readonly rung = signal<Record<Thing, number>>({ basket: 0, mug: 1 });
  /** Never more on the bill than on the shelf: the web shop may have sold it. */
  readonly bill = computed(() => {
    const left = this.left(), rung = this.rung();
    return { basket: Math.min(rung.basket, left.basket), mug: Math.min(rung.mug, left.mug) };
  });
  readonly lines = computed(() => THINGS.filter(({ key }) => this.bill()[key]).map((thing) => ({ ...thing, count: this.bill()[thing.key] })));
  readonly total = computed(() => this.lines().reduce((sum, { count, price }) => sum + count * price, 0));
  readonly orders = signal(0);
  readonly approved = signal(false);

  readonly planned = signal(100);
  /** What stays on the shelf after the hotel has its mugs. */
  readonly spare = computed(() => this.planned() + this.left().mug - WANTED);

  ring(key: Thing): void { this.rung.set({ ...this.bill(), [key]: this.bill()[key] + 1 }); }
  pay(): void {
    const bill = this.bill();
    this.left.update((left) => ({ basket: left.basket - bill.basket, mug: left.mug - bill.mug }));
    this.rung.set({ basket: 0, mug: 0 });
  }
  order(key: Thing): void {
    if (!this.left()[key]) return;
    this.left.update((left) => ({ ...left, [key]: left[key] - 1 }));
    this.orders.update((count) => count + 1);
  }
}
