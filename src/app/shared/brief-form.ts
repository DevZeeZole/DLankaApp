import { Directive, ElementRef, inject, signal, viewChild } from '@angular/core';
import { BUSINESS_TYPES } from '../content/business-types';
import { PublicApi } from '../core/api/public-api';
import { PlanStore } from '../core/plan-store';
import { focusFirstInvalid } from './field-error';

/** What every form that sends the brief has in common: the checks, the sending and the answer. The place that says thank you is #done. */
@Directive()
export abstract class BriefForm {
  private readonly api = inject(PublicApi);
  protected readonly store = inject(PlanStore);
  protected readonly form = this.store.form;
  protected readonly plan = this.store.value;
  protected readonly businessTypes = BUSINESS_TYPES;
  protected readonly tried = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly done = viewChild<ElementRef<HTMLElement>>('done');

  protected bad(name: keyof typeof this.form.controls): boolean {
    this.plan(); // look again after each change
    return this.tried() && this.form.controls[name].invalid;
  }

  protected async submit(element: HTMLElement): Promise<void> {
    this.tried.set(true);
    this.error.set('');
    if (this.busy()) return;
    if (this.form.invalid) return focusFirstInvalid(element);

    this.busy.set(true);
    const { contactName, company, email, phone, businessType, website } = this.form.getRawValue();
    const answer = await this.api.send('create-demo-request', { contactName, company, email, phone, businessType, website, message: this.store.text() });
    this.busy.set(false);
    if (!answer.isSuccessful) return this.error.set(answer.errorMessage);
    this.tried.set(false);
    this.store.says.set('');
    this.store.sent.set(true);
    setTimeout(() => this.done()?.nativeElement.focus());
  }
}
