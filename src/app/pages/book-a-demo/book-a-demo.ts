import { ChangeDetectionStrategy, Component, ElementRef, OnInit, inject, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BUSINESS_TYPES } from '../../content/business-types';
import { PublicApi } from '../../core/api/public-api';
import { SITE } from '../../core/config/site.config';
import { Scene } from '../../core/scene/scene';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { FieldError, focusFirstInvalid } from '../../shared/field-error';

@Component({
  selector: 'app-book-a-demo',
  imports: [ReactiveFormsModule, RouterLink, Breadcrumbs, FieldError, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './book-a-demo.html',
})
export class BookADemo implements OnInit {
  /** From /book-a-demo?type=Retail: the answer given at the end of another page. */
  readonly type = input<string>();

  private readonly scene = inject(Scene);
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
    // Each answer lights a part of the fan behind the form.
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.light());
    this.light();
    inject(SeoService).apply({
      title: `Book a ${SITE.product} demo | ${SITE.company}`,
      description: `Book a demo of ${SITE.product} with ${SITE.company}. Tell us about your business and we will show you the parts that fit it.`,
      path: '/book-a-demo',
      crumbs: this.crumbs,
    });
  }

  ngOnInit(): void {
    const type = BUSINESS_TYPES.find((name) => name === this.type());
    if (type) this.form.patchValue({ businessType: type });
  }

  private light(): void {
    const { website, ...fields } = this.form.controls;
    const all = Object.values(fields);
    this.scene.setFilled(all.filter((field) => field.valid && field.value.trim()).length / all.length);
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
    this.scene.setFilled(1);
    setTimeout(() => this.done()?.nativeElement.focus());
  }
}
