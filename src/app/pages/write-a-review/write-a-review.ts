import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PublicApi } from '../../core/api/public-api';
import { SITE } from '../../core/config/site.config';
import { Scene } from '../../core/scene/scene';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { FieldError, focusFirstInvalid } from '../../shared/field-error';
import { shrinkPhoto } from './photo';

/** The review form: open to anyone, or opened from an invite link (/write-a-review#token), which makes it "verified". */
@Component({
  selector: 'app-write-a-review',
  imports: [ReactiveFormsModule, RouterLink, FieldError, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './write-a-review.html',
  styleUrl: './write-a-review.scss',
})
export class WriteAReview {
  private readonly api = inject(PublicApi);
  private readonly done = viewChild<ElementRef<HTMLElement>>('done');
  private token = '';

  protected readonly site = SITE;
  protected readonly invitedCompany = signal('');
  protected readonly inviteProblem = signal('');
  protected readonly photo = signal('');
  protected readonly photoError = signal('');
  protected readonly tried = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly thanks = signal('');

  protected readonly ratings = [
    { value: 1, label: 'Poor' },
    { value: 2, label: 'Fair' },
    { value: 3, label: 'Good' },
    { value: 4, label: 'Very good' },
    { value: 5, label: 'Excellent' },
  ];

  protected readonly form = inject(NonNullableFormBuilder).group({
    rating: [0, Validators.min(1)],
    comment: ['', [Validators.required, Validators.pattern(/^\s*\S[\s\S]{18,}\S\s*$/), Validators.maxLength(1500)]],
    reviewerName: ['', [Validators.required, Validators.maxLength(80), Validators.pattern(/\S/)]],
    company: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    jobTitle: ['', Validators.maxLength(80)],
    website: [''],
  });

  constructor() {
    // The stars behind the form light up with the rating.
    const scene = inject(Scene);
    scene.setFilled(0);
    this.form.controls.rating.valueChanges.pipe(takeUntilDestroyed()).subscribe((rating) => scene.setFilled(rating / 5));
    // No path: this page stays out of search results.
    inject(SeoService).apply({
      title: `Write a review | ${SITE.company}`,
      description: `Tell others what it is like to work with ${SITE.company}.`,
    });
    const location = inject(Location);
    afterNextRender(() => {
      const token = window.location.hash.slice(1);
      if (!token) return;
      location.replaceState('/write-a-review'); // keep the private token out of the history and out of screenshots
      void this.openInvite(token);
    });
  }

  protected bad(name: keyof typeof this.form.controls): boolean {
    return this.tried() && this.form.controls[name].invalid;
  }

  protected async choosePhoto(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    this.photoError.set('');
    this.photo.set('');
    if (!file) return;
    try {
      this.photo.set(await shrinkPhoto(file));
    } catch {
      input.value = '';
      this.photoError.set('This file could not be read. Use a JPG or PNG photo.');
    }
  }

  protected async submit(element: HTMLElement): Promise<void> {
    this.tried.set(true);
    this.error.set('');
    if (this.busy()) return;
    if (this.form.invalid) return focusFirstInvalid(element);

    this.busy.set(true);
    const answer = await this.api.send('create-review', {
      ...this.form.getRawValue(),
      token: this.token,
      photoBase64: this.photo(),
    });
    this.busy.set(false);
    if (!answer.isSuccessful) return this.error.set(answer.errorMessage);
    this.thanks.set(answer.message);
    setTimeout(() => this.done()?.nativeElement.focus());
  }

  private async openInvite(token: string): Promise<void> {
    const answer = await this.api.send<{ clientName: string; clientCompany: string }>('check-review-invite', { token });
    if (!answer.isSuccessful || !answer.data) return this.inviteProblem.set(answer.errorMessage);
    this.token = token;
    this.invitedCompany.set(answer.data.clientCompany);
    this.form.patchValue({ reviewerName: answer.data.clientName, company: answer.data.clientCompany });
  }
}
