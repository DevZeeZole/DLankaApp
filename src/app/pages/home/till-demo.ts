import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

const ITEMS = [
  { id: 'tea', name: 'Cinnamon tea', price: 950, stock: 48 },
  { id: 'mug', name: 'Clay mug', price: 1250, stock: 12 },
  { id: 'soap', name: 'Coconut soap', price: 480, stock: 30 },
  { id: 'basket', name: 'Reed basket', price: 2600, stock: 7 },
] as const;
type ItemId = (typeof ITEMS)[number]['id'];
type Counts = Record<ItemId, number>;
const NONE: Counts = { tea: 0, mug: 0, soap: 0, basket: 0 };

/** The picture in the hero: a small working till. Paying takes the goods out of the stock room and the online store. */
@Component({
  selector: 'app-till-demo',
  imports: [DecimalPipe, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './till-demo.html',
  styleUrl: './till-demo.scss',
})
export class TillDemo {
  protected readonly items = ITEMS;
  protected readonly stock = signal<Counts>({ tea: 48, mug: 12, soap: 30, basket: 7 });
  protected readonly bill = signal<Counts>({ ...NONE, tea: 2, mug: 1 });
  /** What the last payment took out of stock. */
  protected readonly sold = signal<Counts>(NONE);
  protected readonly notice = signal('');
  /** The product open in the online store. */
  protected readonly shownId = signal<ItemId>('mug');

  protected readonly lines = computed(() => ITEMS.filter((item) => this.bill()[item.id] > 0));
  protected readonly total = computed(() => this.lines().reduce((sum, item) => sum + item.price * this.bill()[item.id], 0));
  protected readonly shown = computed(() => ITEMS.find((item) => item.id === this.shownId())!);

  protected add(id: ItemId): void {
    this.shownId.set(id);
    if (this.bill()[id] >= this.stock()[id]) {
      this.notice.set('That is all there is in stock.');
      return;
    }
    this.notice.set('');
    this.bill.update((bill) => ({ ...bill, [id]: bill[id] + 1 }));
  }

  protected pay(): void {
    const bill = this.bill();
    if (!this.lines().length) {
      this.notice.set('Tap a product first.');
      return;
    }
    this.stock.update((stock) => {
      const left = { ...stock };
      for (const { id } of ITEMS) left[id] -= bill[id];
      return left;
    });
    this.sold.set(bill);
    this.bill.set(NONE);
    this.notice.set('Paid. Stock is updated everywhere.');
  }
}
