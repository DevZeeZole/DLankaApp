import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../core/config/site.config';

/** Closing call to action. Phone and email appear once they are set in site.config.ts. */
@Component({
  selector: 'app-contact-band',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap band">
      <div class="panel">
        <svg class="rings" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="60" stroke-width="22" /><circle cx="200" cy="200" r="115" stroke-width="22" /><circle cx="200" cy="200" r="170" stroke-width="22" /></svg>
        <h2>Tell us how your business runs</h2>
        <p class="lead">We will show you what fits, and say so if something does not.</p>
        <p class="actions">
          <a class="btn" routerLink="/book-a-demo">Book a demo</a>
          @if (contact.phone) { <a class="btn btn--quiet" [href]="'tel:' + contact.phone.replaceAll(' ', '')">Call {{ contact.phone }}</a> }
          @if (contact.email) { <a class="btn btn--quiet" [href]="'mailto:' + contact.email">Email {{ contact.email }}</a> }
        </p>
      </div>
    </section>
  `,
  styles: `
    .band { padding-block: var(--space-section); }
    .panel {
      position: relative; overflow: hidden; display: grid; gap: var(--space-3); padding: clamp(2rem, 6vw, 5rem);
      border-radius: 2rem; background: linear-gradient(115deg, #1b45dc, #2a5ff0 65%, #4aa8ff); color: #fff;
    }
    .panel > :not(.rings) { position: relative; }
    .panel h2 { max-width: 16ch; font-size: var(--text-3xl); }
    .lead { color: #fff; }
    .rings { position: absolute; right: -6rem; bottom: -9rem; width: 34rem; fill: none; stroke: #fff; opacity: 0.22; }
    .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .btn { border-color: #fff; background: #fff; color: #1433a8; }
    .btn:hover { background: #e4ebff; }
    .btn--quiet { background: #0c2a9c; border-color: #0c2a9c; color: #fff; }
    .btn--quiet:hover { background: #081e73; }
  `,
})
export class ContactBand {
  protected readonly contact = CONTACT;
}
