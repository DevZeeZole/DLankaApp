import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PublicApi } from '../../core/api/public-api';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { FieldError, focusFirstInvalid } from '../../shared/field-error';

// Same list as WebsiteRules.BusinessTypes in DWings.Api.
const BUSINESS_TYPES = ['Retail', 'Manufacturing', 'Distribution', 'Online store', 'Other'];

@Component({
  selector: 'app-book-a-demo',
  imports: [ReactiveFormsModule, RouterLink, Breadcrumbs, FieldError],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './book-a-demo.html',
})
export class BookADemo {
  private readonly api = inject(PublicApi);
  private readonly done = viewChild<ElementRef<HTMLElement>>('done');

  protected readonly site = SITE;
  protected readonly businessTypes = BUSINESS_TYPES;
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: 'Book a demo', path: '/book-a-demo' }];
  protected readonly tried = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly thanks = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    contactName: ['', [Validators.required, Validators.maxLength(80), Validators.pattern(/\S/)]],
    company: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', Validators.maxLength(30)],
    businessType: ['', Validators.required],
    message: ['', Validators.maxLength(1500)],
    website: [''],
  });

  constructor() {
    inject(SeoService).apply({
      title: `Book a ${SITE.product} demo | ${SITE.company}`,
      description: `Book a demo of ${SITE.product} with ${SITE.company}. Tell us about your business and we will show you the parts that fit it.`,
      path: '/book-a-demo',
      crumbs: this.crumbs,
    });
  }

  protected bad(name: keyof typeof this.form.controls): boolean {
    return this.tried() && this.form.controls[name].invalid;
  }

  protected async submit(element: HTMLElement): Promise<void> {
    this.tried.set(true);
    this.error.set('');
    if (this.busy()) return;
    if (this.form.invalid) return focusFirstInvalid(element);

    this.busy.set(true);
    const answer = await this.api.send('create-demo-request', this.form.getRawValue());
    this.busy.set(false);
    if (!answer.isSuccessful) return this.error.set(answer.errorMessage);
    this.thanks.set(answer.message);
    setTimeout(() => this.done()?.nativeElement.focus());
  }
}
