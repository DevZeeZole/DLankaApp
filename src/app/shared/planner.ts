import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../content/catalog';
import { GOALS, PLANNER } from '../content/home';
import { UNSURE } from '../core/plan-store';
import { BriefForm } from './brief-form';
import { FieldError } from './field-error';

/** Questions on one side, the brief they write on the other. */
@Component({
  selector: 'app-planner',
  imports: [ReactiveFormsModule, RouterLink, FieldError],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './planner.html',
  styleUrl: './planner.scss',
})
export class Planner extends BriefForm {
  /** It is a page of its own, which has the heading already. */
  readonly page = input(false, { transform: booleanAttribute });

  protected readonly services = [...SERVICES.map(({ slug, name }) => ({ slug: slug as string, name: name as string })), { slug: UNSURE, name: 'Not sure yet' }];
  protected readonly goals = GOALS;
  protected readonly answers = PLANNER;

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.store.text());
      this.store.says.set('Copied.');
    } catch {
      this.store.says.set('Your browser did not allow copying.');
    }
  }
}
