import { ChangeDetectionStrategy, Component, booleanAttribute, effect, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../content/catalog';
import { GOALS, PLANNER } from '../content/home';
import { UNSURE } from '../core/plan-store';
import { Scene } from '../core/scene/scene';
import { StageDirective } from '../core/scene/stage';
import { BriefForm } from './brief-form';
import { FieldError } from './field-error';

/** Questions on one side, the brief they write on the other. The fan of light behind them fills with each answer. */
@Component({
  selector: 'app-planner',
  imports: [ReactiveFormsModule, RouterLink, FieldError, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './planner.html',
  styleUrl: './planner.scss',
})
export class Planner extends BriefForm {
  /** It is a page of its own, so its title is the main heading. */
  readonly page = input(false, { transform: booleanAttribute });

  protected readonly services = [...SERVICES.map(({ slug, name }) => ({ slug: slug as string, name: name as string })), { slug: UNSURE, name: 'Not sure yet' }];
  protected readonly goals = GOALS;
  protected readonly answers = PLANNER;

  constructor() {
    super();
    const scene = inject(Scene);
    effect(() => scene.setFilled(this.store.sent() ? 1 : this.store.filled()));
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.store.text());
      this.store.says.set('Copied.');
    } catch {
      this.store.says.set('Your browser did not allow copying.');
    }
  }
}
