import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { moduleName } from '../content/catalog';
import { FlowStep } from '../content/solutions';

/** Steps along a scale that fills while scrolling. Each step links to its module and shows the record it leaves. */
@Component({
  selector: 'app-flow',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol>
      @for (step of steps(); track step.title) {
        <li>
          <a [routerLink]="'/biz360/' + step.module">{{ name(step.module) }}</a>
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
          <p class="record"><span>{{ step.record[0] }}</span><strong>{{ step.record[1] }}</strong></p>
        </li>
      }
    </ol>
  `,
  styleUrl: './flow.scss',
})
export class Flow {
  readonly steps = input.required<readonly FlowStep[]>();
  protected readonly name = moduleName;
}
