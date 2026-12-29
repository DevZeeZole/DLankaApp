import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { UiFrame } from '../ui-frame';

/** A till beside the stock it changes: one count for the shop and the online store. */
@Component({
  selector: 'app-till-demo',
  imports: [DecimalPipe, UiFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-ui class="wide" name="Register 1" note="Example till">
      <div class="cols">
        <div>
          <div class="shelf">
            @for (item of items(); track item.name) {
              <button type="button" (click)="add($index)"><b><span class="visually-hidden">Add </span>{{ item.name }}</b><span class="soft">{{ item.price | number }}</span>@if (item.bill) { <em><span class="visually-hidden">On the bill: </span>{{ item.bill }}</em> }</button>
            }
          </div>
          <div class="pay"><p>Total LKR<b>{{ total() | number }}</b></p><button type="button" class="btn" (click)="pay()">Take payment</button></div>
          <p role="status">{{ says() }}</p>
        </div>
        <table>
          <thead><tr><th scope="col">Item</th><th scope="col">Shop</th><th scope="col">Online store</th></tr></thead>
          <tbody>
            @for (item of items(); track item.name) {
              <tr [class.moved]="item.sold"><td>{{ item.name }}</td><td>{{ item.stock }}@if (item.sold) { <span> −{{ item.sold }}</span> }</td><td>{{ item.stock ? item.stock + ' available' : 'Sold out' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
    </app-ui>
  `,
  styles: `
    .shelf { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
    .shelf button { position: relative; display: grid; gap: 0.2rem; padding: 0.8rem; border: 1.5px solid #07203838; border-radius: 4px 1rem 4px 1rem; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
    .shelf button:hover { border-color: var(--ink); }
    .shelf button:active { background: #dff1fb; }
    em { position: absolute; right: 0.6rem; bottom: 0.6rem; min-width: 1.6rem; border-radius: 3px 8px; background: #071c30; color: #fff; font-style: normal; font-weight: 700; text-align: center; }
    .pay { display: flex; align-items: end; justify-content: space-between; gap: 1rem; margin-block: 1rem 0.6rem; }
    .pay p b { display: block; font-size: 1.7rem; line-height: 1.1; }
    .moved td { color: #b92b10; }
    table { align-self: start; }
  `,
})
export class TillDemo {
  protected readonly items = signal([
    { name: 'Cinnamon tea', price: 950, stock: 48, bill: 2, sold: 0 },
    { name: 'Clay mug', price: 1250, stock: 12, bill: 1, sold: 0 },
    { name: 'Coconut soap', price: 480, stock: 30, bill: 0, sold: 0 },
    { name: 'Reed basket', price: 2600, stock: 7, bill: 0, sold: 0 },
  ]);
  protected readonly total = computed(() => this.items().reduce((sum, item) => sum + item.price * item.bill, 0));
  protected readonly says = signal('Tap the products, then take the payment.');

  protected add(index: number): void {
    const item = this.items()[index], left = item.bill < item.stock;
    this.says.set(left ? '' : 'That is all there is in stock.');
    if (left) this.items.update((items) => items.map((other) => (other === item ? { ...item, bill: item.bill + 1 } : other)));
  }
  protected pay(): void {
    if (!this.total()) return this.says.set('Tap a product first.');
    this.items.update((items) => items.map((item) => ({ ...item, stock: item.stock - item.bill, sold: item.bill, bill: 0 })));
    this.says.set('Paid. Stock is updated everywhere.');
  }
}
