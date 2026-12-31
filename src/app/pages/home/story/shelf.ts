import { Injectable, computed, inject, signal } from '@angular/core';
import { PlanStore } from '../../../core/plan-store';

export type Thing = 'first' | 'own';
interface Goods { name: string; many: string; detail: string; price: number }
export interface Trade extends Record<Thing, Goods> {
  name: string;
  /** What one piece of the own product needs: name, amount and unit. */
  needs: readonly (readonly [string, number, string])[];
  /** A service job on the bill. */
  job?: readonly [string, string];
}
/** The second product of each trade is the one the owner later makes. Figures are invented. */
export const TRADES: readonly Trade[] = [
  {
    name: 'Retail',
    first: { name: 'Basmati rice', many: 'Bags of rice', detail: '5 kg bag', price: 1950 },
    own: { name: 'Cinnamon tea', many: 'Packs of tea', detail: '100 g pack', price: 950 },
    needs: [['Tea leaves', 0.09, 'kg'], ['Cinnamon', 0.01, 'kg'], ['Boxes', 1, '']],
  },
  {
    name: 'Cosmetics',
    first: { name: 'Face cream', many: 'Face creams', detail: 'Expires Nov 2028', price: 1900 },
    own: { name: 'Herbal soap', many: 'Herbal soaps', detail: 'Expires Mar 2029', price: 450 },
    needs: [['Coconut oil', 0.06, 'kg'], ['Herbs', 0.02, 'kg'], ['Boxes', 1, '']],
  },
  {
    name: 'Clothing',
    first: { name: 'Linen shirt', many: 'Linen shirts', detail: 'Blue, size M', price: 3800 },
    own: { name: 'T-shirt', many: 'T-shirts', detail: 'White, size L', price: 1450 },
    needs: [['Cotton', 1.2, 'm'], ['Thread', 0.1, 'rolls'], ['Labels', 1, '']],
  },
  {
    name: 'Footwear',
    first: { name: 'School shoes', many: 'School shoes', detail: 'Black, size 36', price: 4200 },
    own: { name: 'Sandals', many: 'Pairs of sandals', detail: 'Brown, size 40', price: 2900 },
    needs: [['Leather', 0.2, 'm²'], ['Soles', 2, ''], ['Buckles', 2, '']],
  },
  {
    name: 'Mobile and repairs',
    first: { name: 'Charger', many: 'Chargers', detail: 'Type C', price: 2200 },
    own: { name: 'Phone cover', many: 'Phone covers', detail: 'Black', price: 950 },
    needs: [['Silicone', 0.05, 'kg'], ['Colour', 0.01, 'kg'], ['Boxes', 1, '']],
    job: ['Repair: new screen', 'Ready 4 pm'],
  },
];
const KEYS: readonly Thing[] = ['first', 'own'];
/** What the notebook says, and what the count finds. */
export const NOTED: Record<Thing, number> = { first: 11, own: 15 };
export const FOUND: Record<Thing, number> = { first: 8, own: 12 };
/** Pieces that go to the second branch. */
export const SENT = 4;
/** The shops on the route, and what each one orders. */
export const STOPS: readonly (readonly [string, number])[] = [['Hill Street Stores', 24], ['Lake Road Traders', 0], ['Station Corner', 36]];
/** Pieces the shops on the route want. */
export const WANTED = STOPS.reduce((sum, [, count]) => sum + count, 0);

/** The shop of the story is one small working system: the count, the till, the branch, the route, the web shop and the workshop share a shelf. */
@Injectable()
export class Shelf {
  readonly name = inject(PlanStore).businessName;
  readonly trade = signal(TRADES[0]);
  readonly things = computed(() => KEYS.map((key) => ({ key, ...this.trade()[key] })));
  readonly own = computed(() => this.trade().own);

  readonly counted = signal(false);
  readonly left = signal<Record<Thing, number>>(FOUND);
  private readonly rung = signal<Record<Thing, number>>({ first: 0, own: 1 });
  /** Never more on the bill than on the shelf: the web shop may have sold it. */
  readonly bill = computed(() => {
    const left = this.left(), rung = this.rung();
    return { first: Math.min(rung.first, left.first), own: Math.min(rung.own, left.own) };
  });
  readonly lines = computed(() => this.things().filter(({ key }) => this.bill()[key]).map((thing) => ({ ...thing, count: this.bill()[thing.key] })));
  readonly total = computed(() => this.lines().reduce((sum, { count, price }) => sum + count * price, 0));
  readonly sent = signal(false);

  readonly visited = signal(0);
  readonly ordered = computed(() => STOPS.slice(0, this.visited()).reduce((sum, [, count]) => sum + count, 0));
  readonly orders = signal(0);
  /** Where the online customer is in their evening. The web shop shows it. */
  readonly moment = signal(0);

  readonly planned = signal(100);
  /** What stays on the shelf after the shops have theirs. */
  readonly spare = computed(() => this.planned() + this.left().own - WANTED);
  readonly paid = signal(false);
  readonly banked = signal(false);

  ring(key: Thing): void { this.rung.set({ ...this.bill(), [key]: this.bill()[key] + 1 }); }
  pay(): void {
    const bill = this.bill();
    this.left.update((left) => ({ first: left.first - bill.first, own: left.own - bill.own }));
    this.rung.set({ first: 0, own: 0 });
  }
  send(): void {
    if (this.sent() || this.left().own < SENT) return;
    this.left.update((left) => ({ ...left, own: left.own - SENT }));
    this.sent.set(true);
  }
  order(key: Thing): void {
    if (!this.left()[key]) return;
    this.left.update((left) => ({ ...left, [key]: left[key] - 1 }));
    this.orders.update((count) => count + 1);
  }
}
