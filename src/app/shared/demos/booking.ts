import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import { UiFrame } from '../ui-frame';

const KINDS = [{ name: 'Consultation', minutes: 30 }, { name: 'Full service', minutes: 60 }, { name: 'Follow-up', minutes: 15 }];
const HOURS = ['9:00', '9:30', '10:30', '11:00', '1:30', '2:00', '3:30', '4:00'];

/** A customer books a visit. The slot is then closed for everybody. */
@Component({
  selector: 'app-booking-demo',
  imports: [DatePipe, UiFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-ui class="wide" name="Book a visit" note="Example clinic">
      <div class="cols">
        <div class="ask">
          <fieldset>
            <legend>Service</legend>
            <div class="chips">@for (item of kinds; track item.name) { <button type="button" [attr.aria-pressed]="kind() === $index" (click)="kind.set($index)">{{ item.name }}, {{ item.minutes }} min</button> }</div>
          </fieldset>
          <fieldset>
            <legend>Day</legend>
            <div class="chips">@for (date of days; track $index) { <button type="button" class="day" [attr.aria-pressed]="day() === $index" (click)="pickDay($index)">{{ date | date: 'EEE' }}<b>{{ date | date: 'd' }}</b></button> }</div>
          </fieldset>
          <fieldset>
            <legend>Time</legend>
            <div class="chips">
              @for (hour of hours; track hour) {
                @let gone = taken().has(day() + '-' + $index);
                <button type="button" [attr.aria-pressed]="slot() === $index" [disabled]="gone" [attr.aria-label]="gone ? hour + ', taken' : null" (click)="pickTime($index)">{{ hour }}</button>
              }
            </div>
          </fieldset>
        </div>
        <div #result class="result" role="status" tabindex="-1">
          @if (booked(); as visit) {
            <h3>Booked</h3>
            <p>{{ visit.name }}, {{ visit.date | date: 'EEEE d MMMM' }} at {{ visit.hour }}</p>
            <p class="msg">Reminder, ready to send one day before: “Your {{ visit.name.toLowerCase() }} is tomorrow at {{ visit.hour }}. Reply 1 to confirm, 2 to change.”</p>
          } @else if (slot() >= 0) {
            <h3>{{ kinds[kind()].name }}</h3>
            <p>{{ days[day()] | date: 'EEEE d MMMM' }} at {{ hours[slot()] }}</p>
            <button type="button" class="btn" (click)="book()">Confirm booking</button>
          } @else {
            <h3>Pick a time</h3>
            <p>Grey times are already taken by other customers.</p>
          }
        </div>
      </div>
    </app-ui>
  `,
  styles: `
    .ask { display: grid; gap: 1.1rem; align-content: start; }
    .day { display: grid; justify-items: center; min-width: 3.3rem; }
    .day b { font-size: 1.15rem; }
  `,
})
export class BookingDemo {
  protected readonly kinds = KINDS;
  protected readonly hours = HOURS;
  protected readonly days = Array.from({ length: 5 }, (_, i) => { const date = new Date(); date.setDate(date.getDate() + i + 1); return date; });
  protected readonly kind = signal(0);
  protected readonly day = signal(0);
  protected readonly slot = signal(-1);
  protected readonly booked = signal<{ name: string; date: Date; hour: string } | null>(null);
  protected readonly taken = signal<ReadonlySet<string>>(new Set(['0-1', '0-3', '0-6', '1-0', '1-4', '2-2', '2-3', '2-7', '3-5', '4-0', '4-1']));
  private readonly result = viewChild.required<ElementRef<HTMLElement>>('result');

  protected pickDay(day: number): void {
    this.day.set(day);
    this.pickTime(-1);
  }
  protected pickTime(slot: number): void {
    this.slot.set(slot);
    this.booked.set(null);
  }
  protected book(): void {
    this.booked.set({ name: KINDS[this.kind()].name, date: this.days[this.day()], hour: HOURS[this.slot()] });
    this.taken.update((taken) => new Set(taken).add(`${this.day()}-${this.slot()}`));
    this.slot.set(-1);
    // The button that was pressed is gone.
    this.result().nativeElement.focus({ preventScroll: true });
  }
}
