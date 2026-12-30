import { ChangeDetectionStrategy, Component, ElementRef, booleanAttribute, effect, inject, input, signal, viewChild } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BUSINESS_TYPES } from '../content/business-types';
import { SERVICES } from '../content/catalog';
import { GOALS, PLANNER } from '../content/home';
import { PublicApi } from '../core/api/public-api';
import { PlanStore, UNSURE } from '../core/plan-store';
import { Scene } from '../core/scene/scene';
import { StageDirective } from '../core/scene/stage';
import { FieldError, focusFirstInvalid } from './field-error';

/** Questions on one side, the brief they write on the other. The fan of light behind them fills with each answer. */
@Component({
  selector: 'app-planner',
  imports: [ReactiveFormsModule, RouterLink, FieldError, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './planner.html',
  styleUrl: './planner.scss',
})
export class Planner {
  /** It is a page of its own, so its title is the main heading. */
  readonly page = input(false, { transform: booleanAttribute });

  private readonly api = inject(PublicApi);
  protected readonly store = inject(PlanStore);
  protected readonly form = this.store.form;
  protected readonly plan = this.store.value;
  protected readonly services = [...SERVICES.map(({ slug, name }) => ({ slug: slug as string, name: name as string })), { slug: UNSURE, name: 'Not sure yet' }];
  protected readonly goals = GOALS;
  protected readonly answers = PLANNER;
  protected readonly businessTypes = BUSINESS_TYPES;
  protected readonly tried = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly done = viewChild<ElementRef<HTMLElement>>('done');

  constructor() {
    const scene = inject(Scene);
    effect(() => scene.setFilled(this.store.sent() ? 1 : this.store.filled()));
  }

  protected bad(name: keyof typeof this.form.controls): boolean {
    this.plan(); // look again after each change
    return this.tried() && this.form.controls[name].invalid;
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.store.text());
      this.store.says.set('Copied.');
    } catch {
      this.store.says.set('Your browser did not allow copying.');
    }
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
