import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ITEMS, ItemId, TillStore } from '../../core/till-store';
import { Scene } from '../../core/scene/scene';

/** A small working till. Paying takes the goods out of stock and sends the sale around the ring behind it. */
@Component({
  selector: 'app-till',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="till" role="group" aria-label="Example till">
      @for (item of items; track item.id) {
        <button type="button" (click)="add(item.id)">
          @if (till.bill()[item.id]; as count) { <em><span class="visually-hidden">On the bill: </span>{{ count }}</em> }
          <span class="visually-hidden">Add </span>{{ item.name }}
          <span class="price">{{ item.price | number }}</span>
          <span class="stock" [class.moved]="till.sold()[item.id]">{{ till.stock()[item.id] }} left</span>
        </button>
      }
      <div class="bar">
        <p><span>Example till, total LKR</span><strong>{{ till.total() | number }}</strong></p>
        <button class="pay" type="button" (click)="pay()">Take payment</button>
      </div>
    </div>
    <p class="notice" role="status">{{ till.notice() || 'Tap the products, then take the payment.' }}</p>
  `,
  styles: `
    :host { display: block; width: min(100%, 32rem); }
    .till { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); overflow: hidden; border-radius: 4px 26px 4px 26px; background: linear-gradient(120deg, #fffffff5, #dff1fbeb); color: #071c30; box-shadow: 0 30px 60px -24px #04203a99, inset 0 1px #fff; }
    button { position: relative; display: flex; flex-direction: column; align-items: flex-start; min-height: 6.3rem; padding: 0.75rem 0.7rem; border: 0; border-right: 1px solid #07203826; background: none; color: inherit; font: 600 0.9rem / 1.25 var(--font); text-align: left; cursor: pointer; transition: background 0.2s; }
    button:nth-child(4) { border-right: 0; }
    button:hover { background: #fff; }
    button:active { background: #c6e5f5; }
    button:focus-visible { outline-offset: -4px; }
    em { position: absolute; right: 0.5rem; bottom: 0.5rem; min-width: 1.5rem; padding: 0.1rem 0.3rem; border-radius: 3px 8px 3px 8px; background: #071c30; color: #fff; font-style: normal; font-weight: 700; text-align: center; }
    .price, .stock { font-weight: 400; color: #38546d; }
    .price { margin-top: auto; }
    .stock.moved { color: #b92b10; font-weight: 650; }
    .bar { grid-column: 1 / -1; display: flex; align-items: stretch; justify-content: space-between; border-top: 1px solid #07203826; }
    .bar p { display: grid; align-content: center; padding: 0.7rem 0.9rem; color: #38546d; font-size: 0.875rem; line-height: 1.3; }
    strong { color: #071c30; font-size: 1.7rem; font-weight: 620; font-stretch: 112%; line-height: 1.1; }
    .pay { justify-content: center; min-height: 4.4rem; padding: 0 1.6rem 0 2.5rem; border: 0; clip-path: polygon(18px 0, 100% 0, 100% 100%, 0 100%); background: #071c30; color: #fff; font-size: 1rem; white-space: nowrap; }
    .pay:hover, .pay:active { background: var(--live); color: #1a0500; }
    .notice { width: fit-content; margin-top: 0.7rem; padding: 0.2rem 0.7rem; border-radius: 4px 0.8rem 4px 0.8rem; background: #08294ab8; min-height: 1.5em; color: #fff; font-size: 0.95rem; font-weight: 550; }
    @media (max-width: 30rem) { button { min-height: 6rem; padding: 0.6rem 0.45rem; font-size: 0.8rem; } em { right: 0.3rem; bottom: 0.35rem; min-width: 1.25rem; } .pay { padding: 0 1rem 0 2rem; } .bar p { font-size: 0.8rem; } }
  `,
})
export class Till {
  private readonly scene = inject(Scene);
  protected readonly till = inject(TillStore);
  protected readonly items = ITEMS;

  protected add(id: ItemId): void {
    this.till.add(id);
    this.scene.nudge(0);
  }

  protected pay(): void {
    if (this.till.pay()) this.scene.sell();
  }
}
