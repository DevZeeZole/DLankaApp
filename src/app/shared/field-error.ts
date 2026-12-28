import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Message under a form field. The field points to it with aria-describedby="<for>-error". */
@Component({
  selector: 'app-field-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (show()) { <p class="error" [id]="for() + '-error'">{{ text() }}</p> }`,
})
export class FieldError {
  readonly for = input.required<string>();
  readonly show = input.required<boolean>();
  readonly text = input.required<string>();
}

/** Puts the keyboard on the first field that needs attention. */
export function focusFirstInvalid(form: HTMLElement): void {
  setTimeout(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}
