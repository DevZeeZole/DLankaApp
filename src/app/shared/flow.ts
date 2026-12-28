import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { moduleName } from '../content/catalog';
import { FlowStep } from '../content/solutions';
import { Icon } from './icon';

/** Steps along a line that fills while scrolling. Each step links to its module and shows the record it leaves. */
@Component({
  selector: 'app-flow',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol>
      @for (step of steps(); track step.title) {
        <li>
          <span class="dot"><app-icon [name]="step.module" /></span>
          <a [routerLink]="'/biz360/' + step.module">{{ name(step.module) }}</a>
          <div>
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </div>
          <p class="record"><span>{{ step.record[0] }}</span> <strong>{{ step.record[1] }}</strong></p>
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
