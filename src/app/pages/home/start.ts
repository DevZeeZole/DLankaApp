import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/catalog';
import { BriefForm } from '../../shared/brief-form';
import { FieldError } from '../../shared/field-error';

/** The last step: the name and the list are already here. It sends the same brief as the planner. */
@Component({
  selector: 'app-start',
  imports: [ReactiveFormsModule, RouterLink, FieldError],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two" id="start">
      <div class="words">
        <h2>Tell us what you need</h2>
        @if (store.sent()) {
          <div #done class="sent" tabindex="-1">
            <h3>Your brief is on its way</h3>
            <p>Thank you. We read it and contact you about the next step.</p>
          </div>
        } @else {
          <p class="lead">Your name and your list are already here. Add how to reach you, and we take it from there.</p>
          <form #element [formGroup]="form" (ngSubmit)="submit(element)" novalidate>
            <ul class="marks" aria-label="Your list">@for (name of list(); track name) { <li>{{ name }}</li> } @empty { <li>Nothing chosen yet. That is fine too.</li> }</ul>
            <div class="grid">
              <div class="field">
                <label for="who">Your name</label>
                <input id="who" formControlName="contactName" autocomplete="name" maxlength="80" [attr.aria-invalid]="bad('contactName')" aria-describedby="who-error" />
                <app-field-error for="who" [show]="bad('contactName')" text="Enter your name." />
              </div>
              <div class="field">
                <label for="company">Company</label>
                <input id="company" formControlName="company" autocomplete="organization" maxlength="120" [attr.aria-invalid]="bad('company')" aria-describedby="company-error" />
                <app-field-error for="company" [show]="bad('company')" text="Enter your company name." />
              </div>
              <div class="field">
                <label for="email">Email</label>
                <input id="email" type="email" formControlName="email" autocomplete="email" maxlength="150" [attr.aria-invalid]="bad('email')" aria-describedby="email-error" />
                <app-field-error for="email" [show]="bad('email')" text="Enter an email address like name@example.com." />
              </div>
              <div class="field">
                <label for="kind">Type of business</label>
                <select id="kind" formControlName="businessType" [attr.aria-invalid]="bad('businessType')" aria-describedby="kind-error">
                  <option value="" disabled>Choose one</option>
                  @for (type of businessTypes; track type) { <option [value]="type">{{ type }}</option> }
                </select>
                <app-field-error for="kind" [show]="bad('businessType')" text="Choose your type of business." />
              </div>
            </div>
            <div class="trap" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" formControlName="website" tabindex="-1" autocomplete="off" /></div>
            <p class="error" role="alert">{{ error() }}</p>
            <div class="actions"><button class="btn" type="submit" [disabled]="busy()">{{ busy() ? 'Sending…' : 'Send my brief' }}</button><a class="btn btn--quiet" routerLink="/plan-a-project">Add more details</a></div>
            <p class="hint">We use these details only to answer you.</p>
          </form>
        }
      </div>
      <div class="slot" data-form="sun"><p class="say"><b>{{ store.businessName() }}</b><span>360°, looked after together</span></p></div>
    </section>
  `,
  styles: `
    :host { display: block; }
    form { display: grid; gap: 1.1rem; width: min(100%, 36rem); }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem 1.5rem; }
    .field { align-content: start; }
    .sent { display: grid; gap: 0.6rem; outline: none; }
    @media (max-width: 430px) { .grid { grid-template-columns: 1fr; } }
  `,
})
export class Start extends BriefForm {
  protected readonly list = computed(() => this.plan().services.map((slug) => SERVICES.find((item) => item.slug === slug)?.name ?? 'Not sure yet'));
}
