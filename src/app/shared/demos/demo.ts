import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DemoKey } from '../../content/home';
import { AutomationDemo } from './automation';
import { BookingDemo } from './booking';
import { DashboardDemo } from './dashboard';
import { InvoiceDemo } from './invoice';
import { TillDemo } from './till';

/** One of the working examples. They run in the browser and send nothing. */
@Component({
  selector: 'app-demo',
  imports: [AutomationDemo, BookingDemo, DashboardDemo, InvoiceDemo, TillDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (key()) {
      @case ('booking') { <app-booking-demo /> }
      @case ('invoice') { <app-invoice-demo /> }
      @case ('automation') { <app-automation-demo /> }
      @case ('dashboard') { <app-dashboard-demo /> }
      @case ('till') { <app-till-demo /> }
    }
  `,
})
export class Demo {
  readonly key = input.required<DemoKey>();
}
