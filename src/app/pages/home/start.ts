import { ChangeDetectionStrategy, Component, ElementRef, PLATFORM_ID, computed, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/catalog';
import { NEEDS } from '../../content/story';
import { BriefForm } from '../../shared/brief-form';
import { FieldError } from '../../shared/field-error';
import { CIRCLE_CHANGED, seal } from './story/circle';

/** The kinds of business as they stand in the letter. The values stay those of the API. */
const KINDS: Record<string, string> = { Retail: 'a retail business', Manufacturing: 'a manufacturing business', Distribution: 'a distribution business', 'Online store': 'an online store', Other: 'another kind of business' };

/** The last step is a letter that is half written already. It sends the same brief as the planner. */
@Component({
  selector: 'app-start',
  imports: [ReactiveFormsModule, RouterLink, FieldError],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap" id="start" tabindex="-1">
      <h2>Tell us what you need</h2>
      <div class="desk" [class.posted]="store.sent()">
        @if (store.sent()) {
          <div #done class="sent" tabindex="-1" animate.enter="arrive">
            <h3>Your brief is on its way</h3>
            <p>Thank you. We read it and contact you about the next step.</p>
          </div>
        } @else {
          <div class="shade" animate.leave="fold">
            <form class="letter" #element [formGroup]="form" (ngSubmit)="submit(element)" novalidate>
              <p>Hello Digital Lanka,</p>
              <p>
                I am <input id="who" formControlName="contactName" aria-label="Your name" placeholder="your name" autocomplete="name" maxlength="80" [attr.aria-invalid]="bad('contactName')" aria-describedby="who-error" />
                from <input id="company" formControlName="company" aria-label="Company" placeholder="your company" autocomplete="organization" maxlength="120" [attr.aria-invalid]="bad('company')" aria-describedby="company-error" />,
                <select id="kind" formControlName="businessType" aria-label="Type of business" [class.open]="!plan().businessType" [attr.aria-invalid]="bad('businessType')" aria-describedby="kind-error">
                  <option value="" disabled selected>type of business</option>
                  @for (type of businessTypes; track type) { <option [value]="type">{{ kinds[type] }}</option> }
                </select>.
              </p>
              <div class="need">
                <p>{{ list().length ? 'I need' : 'I am not sure yet what I need. Please help me decide.' }}</p>
                <ul aria-label="Your list">@for (item of list(); track item.slug) { <li><button type="button" [attr.aria-label]="'Remove ' + item.name" (click)="store.toggle('services', item.slug)">{{ item.name }}</button></li> }</ul>
                <details>
                  <summary>{{ list().length ? 'Add more' : 'Choose services' }}</summary>
                  <div class="chips">@for (item of rest(); track item.slug) { <button type="button" (click)="store.toggle('services', item.slug)">{{ item.name }}</button> }</div>
                </details>
              </div>
              <p>Please reply to <input id="email" type="email" formControlName="email" aria-label="Email" placeholder="your email" autocomplete="email" maxlength="150" [attr.aria-invalid]="bad('email')" aria-describedby="email-error" />.</p>
              <div class="trap" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" formControlName="website" tabindex="-1" autocomplete="off" /></div>
              <div class="wrong">
                <app-field-error for="who" [show]="bad('contactName')" text="Enter your name." />
                <app-field-error for="company" [show]="bad('company')" text="Enter your company name." />
                <app-field-error for="kind" [show]="bad('businessType')" text="Choose your type of business." />
                <app-field-error for="email" [show]="bad('email')" text="Enter an email address like name@example.com." />
                <p class="error" role="alert">{{ error() }}</p>
              </div>
              <div class="actions"><button class="btn" type="submit" [disabled]="busy()">{{ busy() ? 'Sending…' : 'Send my brief' }}</button><a class="btn btn--quiet" routerLink="/plan-a-project">Add more details</a></div>
              <p class="hint">We use these details only to answer you.</p>
            </form>
          </div>
        }
        <div class="slot" [attr.data-form]="store.sent() ? 'mail' : 'seal'">
          @if (!store.sent()) { <p class="say"><b>{{ count() }} of 5</b><span>{{ count() === 5 ? 'Ready to send' : 'parts written' }}</span></p> }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    #start { outline: none; }
    h2 { margin-bottom: clamp(1.8rem, 3vw, 2.8rem); }
    .desk { --seal: 19rem; position: relative; display: grid; max-width: 78rem; }
    .desk > :not(.slot) { grid-area: 1 / 1; }
    .shade { margin-right: calc(var(--seal) / 2); filter: drop-shadow(0 1.6rem 2.4rem #1a49cf2e) drop-shadow(0 1px 1px #0b153426); }
    /* A sheet with the striped edge of air mail, and a round bite where the seal sits. */
    .letter {
      display: grid; gap: 1.5rem; padding: clamp(2.6rem, 4.5vw, 4rem) clamp(1.3rem, 4.5vw, 4.2rem) clamp(1.8rem, 3.4vw, 3rem); border-radius: 4px 2.6rem 0 2.6rem;
      background: repeating-linear-gradient(-55deg, #2459eb 0 1.5rem, #fff 1.5rem 2.6rem, #0b1534 2.6rem 4.1rem, #fff 4.1rem 5.2rem) 0 0 / 100% 0.75rem no-repeat, #fff;
      mask: radial-gradient(circle calc(var(--seal) / 2 + 0.4rem) at 100% calc(100% - var(--seal) * 0.42), #0000 99%, #000);
    }
    .letter > p:not(.hint), .need > p { font-size: clamp(1.4rem, 1.05rem + 1.25vw, 2.15rem); font-weight: 540; font-stretch: 106%; letter-spacing: -0.03em; line-height: 1.75; }
    .letter > p:first-child { font-weight: 680; line-height: 1.2; }
    .letter > p:nth-of-type(n + 3), .need, .wrong, .actions, .hint { padding-right: calc(var(--seal) / 2 - 1rem); }
    .letter > p :is(input, select) {
      field-sizing: content; min-width: 6.5ch; max-width: 100%; padding: 0.1em 0.18em 0.1em 0.3em; border: 0; border-bottom: 2.5px solid #7d9cf0; border-radius: 4px 4px 0 0; background: #edf2ff; color: var(--brand); font: inherit; font-weight: 660; line-height: 1.3; letter-spacing: inherit; transition: background 0.3s, border-color 0.3s;
    }
    .letter ::placeholder, .open { color: #51639a !important; opacity: 1; font-weight: 500; }
    option { background: #fff; color: var(--ink); font-size: 1rem; }
    .letter > p :is(input, select):is(:hover, :focus) { border-color: var(--live); background: #dbe6ff; }
    .letter > p [aria-invalid='true'] { border-color: var(--danger); background: #fdeeed; }
    .letter > p input:not(:placeholder-shown) { min-width: 2ch; }
    @supports not (field-sizing: content) { .letter > p input { width: 11ch; } #email { width: 16ch !important; } }

    .need { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.6rem; }
    .need > p { line-height: 1.3; }
    ul { display: contents; list-style: none; }
    li button { display: flex; align-items: center; gap: 0.6rem; min-height: 2.75rem; padding: 0.4rem 1rem; border: 0; border-radius: 4px 1rem 4px 1rem; background: var(--live); color: #fff; font: 620 1.05rem / 1.2 var(--font); text-align: left; cursor: pointer; }
    li button::after { content: ''; flex: none; width: 0.75rem; height: 0.75rem; background: linear-gradient(45deg, #0000 42%, #fff 0 58%, #0000 0), linear-gradient(-45deg, #0000 42%, #fff 0 58%, #0000 0); }
    li button:hover { background: #0b1534; }
    details[open] { width: 100%; }
    summary { width: fit-content; min-height: 2.75rem; padding: 0.6rem 1rem; border: 1.5px dashed #5a86f5; border-radius: 4px 1rem 4px 1rem; color: var(--brand); font-weight: 620; line-height: 1.3; list-style: none; cursor: pointer; }
    summary::-webkit-details-marker { display: none; }
    summary::before { content: '+ '; }
    [open] summary::before { content: '− '; }
    summary:hover { background: #edf2ff; }
    .chips { margin-top: 0.7rem; }
    .wrong { display: grid; gap: 0.2rem; }
    .hint { margin-top: -0.6rem; }

    .slot { position: absolute; right: 0; bottom: calc(var(--seal) * -0.08); width: var(--seal); height: var(--seal); }
    .slot .say span { font-size: 0.92rem; }
    .sent { align-self: center; display: grid; gap: 0.8rem; max-width: 32rem; padding-block: 3rem; outline: none; }
    .sent h3 { font-size: clamp(2rem, 1.4rem + 2vw, 3.4rem); font-stretch: 116%; letter-spacing: -0.045em; line-height: 1.02; text-wrap: balance; }
    .posted { min-height: 27rem; }
    .posted .slot { inset: 0 0 auto auto; width: min(52%, 36rem); height: 100%; }

    @media (max-width: 899px) {
      .desk { --seal: 15rem; }
      .shade { margin: 0 0 calc(var(--seal) / 2); }
      .letter { padding-bottom: calc(var(--seal) / 2 + 1.6rem); border-radius: 4px 2.2rem 4px 2.2rem; mask: radial-gradient(circle calc(var(--seal) / 2 + 0.4rem) at 50% 100%, #0000 99%, #000); }
      .letter > *, .letter > p:nth-of-type(n + 3) { padding-right: 0 !important; }
      .slot { right: calc(50% - var(--seal) / 2); bottom: 0; }
      .posted { grid-template-rows: auto 17rem; min-height: 0; }
      .posted .slot { inset: auto 0 0; width: 100%; height: 17rem; }
    }
    @media (prefers-reduced-motion: no-preference) {
      .fold { transform-origin: 70% 50%; animation: fold 0.9s cubic-bezier(0.5, 0, 0.8, 0.4) both; }
      .arrive { animation: arrive 0.8s 0.75s var(--ease) both; }
      .posted .slot { animation: fly 2.6s 0.5s cubic-bezier(0.3, 0, 0.2, 1) both; }
    }
    /* The sheet folds in three and shrinks into the envelope, which then takes off and comes to rest beside the words. */
    @keyframes fold { 45% { transform: perspective(70rem) rotateX(38deg) scale(0.8, 0.4); opacity: 1; } to { transform: translateX(24%) perspective(70rem) rotateX(60deg) scale(0.25, 0.08); opacity: 0; } }
    @keyframes arrive { from { opacity: 0; translate: 0 1.5rem; } }
    @keyframes fly { from { transform: translate(-30%, 12%) scale(0.6); } 45% { transform: translate(-6%, -16%) scale(0.9); } 72% { transform: translate(5%, 5%); } }
  `,
})
export class Start extends BriefForm {
  protected readonly kinds = KINDS;
  protected readonly list = computed(() => SERVICES.filter((item) => this.plan().services.includes(item.slug)));
  protected readonly rest = computed(() => NEEDS.flatMap((group) => group.services).filter((item) => !this.plan().services.includes(item.slug)));
  /** The five parts of the letter that are written. */
  private readonly written = computed(() => {
    const { contactName, company, businessType, services, email } = this.plan();
    return [contactName.trim(), company.trim(), businessType, services.length, email && this.form.controls.email.valid].map(Boolean);
  });
  protected readonly count = computed(() => this.written().filter(Boolean).length);

  constructor() {
    super();
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    const page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let before = this.store.sent();
    // The page gets shorter when the letter leaves, so the thank you comes to the screen.
    effect(() => {
      const sent = this.store.sent();
      if (sent && !before) setTimeout(() => page.scrollIntoView(), 50);
      before = sent;
    });
    effect(() => {
      this.written().forEach((on, i) => { seal[i] = on; });
      if (browser) dispatchEvent(new Event(CIRCLE_CHANGED));
    });
  }
}
