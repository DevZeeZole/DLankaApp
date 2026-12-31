import { ChangeDetectionStrategy, Component, OnDestroy, computed, signal } from '@angular/core';
import { UiFrame } from '../ui-frame';

type Field = 'from' | 'number' | 'date' | 'total';
const FIELDS: readonly { key: Field; name: string }[] = [
  { key: 'from', name: 'Supplier' }, { key: 'number', name: 'Invoice number' }, { key: 'date', name: 'Date' }, { key: 'total', name: 'Total LKR' },
];
const DOCUMENTS: readonly (Record<Field, string> & { lines: readonly (readonly [string, string])[]; doubt: Field; why: string })[] = [
  { from: 'Lakmini Packaging', number: 'LP-2291', date: '12 Nov 2026', lines: [['Gift boxes × 200', '18,000.00'], ['Paper tape × 24', '3,600.00']], total: '21,600.00', doubt: 'date', why: 'The date is smudged. Please check it.' },
  { from: 'Hill Country Teas', number: '00873', date: '3 Dec 2026', lines: [['Cinnamon tea, 100 g × 48', '29,760.00']], total: '29,760.00', doubt: 'number', why: 'This number was used once before. Is it a new invoice?' },
  { from: 'Southern Clay Works', number: 'SC/118', date: '8 Dec 2026', lines: [['Stoneware clay, 45 kg', '13,500.00'], ['Clear glaze, 3 litres', '7,200.00'], ['Transport', '2,000.00']], total: '22,700.00', doubt: 'total', why: 'The total is above your usual order. A manager should approve it.' },
];
const SAVED = FIELDS.length + 1;

/** Prepared answers that show how a document reader works with a person. Nothing is really read. */
@Component({
  selector: 'app-invoice-demo',
  imports: [UiFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let page = document();
    <app-ui class="wide" name="Invoice reader" note="Prepared example">
      <div class="chips" role="group" aria-label="Invoice">@for (item of documents; track item.number) { <button type="button" [attr.aria-pressed]="at() === $index" (click)="open($index)">{{ item.from }}</button> }</div>
      <div class="cols">
        <div class="page">
          <h3><span [class.seen]="read() > 0">{{ page.from }}</span></h3>
          <p>Invoice <span [class.seen]="read() > 1">{{ page.number }}</span></p>
          <p>Date <span [class.seen]="read() > 2">{{ page.date }}</span></p>
          <dl>
            @for (line of page.lines; track line[0]) { <div><dt>{{ line[0] }}</dt><dd>{{ line[1] }}</dd></div> }
            <div class="total"><dt>Total</dt><dd><span [class.seen]="read() > 3">{{ page.total }}</span></dd></div>
          </dl>
        </div>
        <div class="entry">
          <dl>
            @for (field of fields; track field.key) {
              <div [class.doubt]="read() > $index && read() < saved && field.key === page.doubt"><dt>{{ field.name }}</dt><dd>{{ read() > $index ? page[field.key] : '…' }}</dd></div>
            }
          </dl>
          <p role="status">{{ says() }}</p>
          <button type="button" class="btn" [attr.aria-disabled]="busy()" (click)="press()">{{ read() === saved ? 'Read another' : read() === fields.length ? 'It is right, save it' : 'Read this invoice' }}</button>
        </div>
      </div>
    </app-ui>
  `,
  styles: `
    .page { display: grid; gap: 0.4rem; align-content: start; padding: 1.4rem 1.4rem 2rem; background: #edf2ff; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 0.7rem), 90% 100%, 80% calc(100% - 0.7rem), 70% 100%, 60% calc(100% - 0.7rem), 50% 100%, 40% calc(100% - 0.7rem), 30% 100%, 20% calc(100% - 0.7rem), 10% 100%, 0 calc(100% - 0.7rem)); }
    .page p, .entry dt { color: var(--ink-soft); }
    dl div { display: flex; justify-content: space-between; gap: 1rem; padding: 0.5rem 0; border-top: 1px dashed #8fa6dc; }
    dd { font-weight: 600; text-align: right; }
    .total { font-size: 1.2rem; }
    .seen { background: #ffd9d0; box-shadow: 0 0 0 0.2rem #ffd9d0; }
    .entry { display: grid; gap: 0.9rem; align-content: start; justify-items: start; }
    .entry dl { width: 100%; }
    .entry .doubt { padding-inline: 0.6rem; background: #fff0ec; box-shadow: inset 0 0 0 2px var(--live); }
    [role=status] { min-height: 3em; }
  `,
})
export class InvoiceDemo implements OnDestroy {
  protected readonly documents = DOCUMENTS;
  protected readonly fields = FIELDS;
  protected readonly saved = SAVED;
  protected readonly at = signal(0);
  protected readonly document = computed(() => DOCUMENTS[this.at()]);
  /** Number of fields read so far. One more: saved by a person. */
  protected readonly read = signal(0);
  protected readonly busy = signal(false);
  protected readonly says = computed(() =>
    this.read() === SAVED ? 'Saved. A person checked the marked field.' : this.read() === FIELDS.length ? this.document().why : this.busy() ? 'Reading…' : 'Nothing read yet.',
  );
  private timer?: ReturnType<typeof setTimeout>;

  protected open(index: number): void {
    clearTimeout(this.timer);
    this.busy.set(false);
    this.at.set(index);
    this.read.set(0);
  }
  protected press(): void {
    if (this.busy()) return;
    if (this.read() === SAVED) return this.open((this.at() + 1) % DOCUMENTS.length);
    if (this.read() === FIELDS.length) return this.read.set(SAVED);
    this.busy.set(true);
    this.next(180);
  }
  private next(pause: number): void {
    this.timer = setTimeout(() => {
      this.read.update((read) => read + 1);
      if (this.read() < FIELDS.length) this.next(480);
      else this.busy.set(false);
    }, pause);
  }
  ngOnDestroy(): void { clearTimeout(this.timer); }
}
