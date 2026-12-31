import { Injectable, computed, signal } from '@angular/core';

export const ITEMS = [
  { id: 'tea', name: 'Cinnamon tea', price: 950 },
  { id: 'mug', name: 'Clay mug', price: 1250 },
  { id: 'soap', name: 'Coconut soap', price: 480 },
  { id: 'basket', name: 'Reed basket', price: 2600 },
] as const;
export type ItemId = (typeof ITEMS)[number]['id'];
type Counts = Record<ItemId, number>;
const NONE: Counts = { tea: 0, mug: 0, soap: 0, basket: 0 };

/** The example till on the page of Biz360. The names around the ring read the same numbers. */
@Injectable({ providedIn: 'root' })
export class TillStore {
  readonly stock = signal<Counts>({ tea: 48, mug: 12, soap: 30, basket: 7 });
  readonly bill = signal<Counts>({ ...NONE, tea: 2, mug: 1 });
  /** What the last payment took out of stock. */
  readonly sold = signal<Counts>(NONE);
  readonly paid = signal(0);
  readonly notice = signal('');
  /** Where the last sale is on its way through the modules (0 to 3), or -1. */
  readonly step = signal(-1);
  private readonly timers: ReturnType<typeof setTimeout>[] = [];
  /** The product open in the online store. */
  private readonly shownId = signal<ItemId>('mug');

  readonly total = computed(() => ITEMS.reduce((sum, item) => sum + item.price * this.bill()[item.id], 0));
  readonly shown = computed(() => ITEMS.find((item) => item.id === this.shownId())!);
  readonly shownStock = computed(() => this.stock()[this.shownId()]);

  add(id: ItemId): void {
    this.shownId.set(id);
    if (this.bill()[id] >= this.stock()[id]) return this.notice.set('That is all there is in stock.');
    this.notice.set('');
    this.bill.update((bill) => ({ ...bill, [id]: bill[id] + 1 }));
  }

  /** Returns false when there is nothing to pay for. */
  pay(): boolean {
    const bill = this.bill();
    if (!this.total()) {
      this.notice.set('Tap a product first.');
      return false;
    }
    this.stock.update((stock) => {
      const left = { ...stock };
      for (const { id } of ITEMS) left[id] -= bill[id];
      return left;
    });
    this.paid.set(this.total());
    this.sold.set(bill);
    this.bill.set(NONE);
    this.notice.set('Paid. Stock is updated everywhere.');
    this.travel();
    return true;
  }

  /** Sends the sale from the till to the stock, the online store and the planner. */
  private travel(): void {
    this.timers.splice(0).forEach(clearTimeout);
    [0, 1, 2, 3, -1].forEach((step, i) => this.timers.push(setTimeout(() => this.step.set(step), i * 1500)));
  }
}
