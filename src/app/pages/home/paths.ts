import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUILT, READY } from '../../content/story';
import { SITE } from '../../core/config/site.config';

/** After the story: the system that is ready, and the work made to measure. */
@Component({
  selector: 'app-paths',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap">
      <h2>Two ways to get there</h2>
      <p class="lead">Start with what is ready, have something built, or join the two. One team does both.</p>
      <div class="both">
        <div>
          <h3>{{ product }}, ready now</h3>
          <p>Our own business system. Begin with the chapter you are in, and add the next module when you reach it. They all share the same stock, branches and people.</p>
          <ul>@for (item of ready; track item[2]) { <li><span>{{ item[1] }}</span><a [routerLink]="'/' + item[3]">{{ item[2] }}</a></li> }</ul>
          <div class="actions"><a class="btn" routerLink="/book-a-demo">Book a demo</a><a class="btn btn--quiet" routerLink="/biz360">Explore {{ product }}</a></div>
        </div>
        <div>
          <h3>Built for you</h3>
          <p>Separate development, for the part of your business that no ready system covers. It can stand alone, or connect to {{ product }} or the system you already use.</p>
          <ul>@for (item of built; track item[1]) { <li><a [routerLink]="'/' + item[1]">{{ item[0] }}</a></li> }</ul>
          <div class="actions"><a class="btn" routerLink="/plan-a-project">Plan a project</a><a class="btn btn--quiet" routerLink="/services">See all services</a></div>
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .lead { max-width: 46ch; margin-top: 1.1rem; }
    .both { display: grid; grid-template-columns: 1.25fr 1fr; gap: 3rem clamp(2rem, 6vw, 7rem); margin-top: clamp(2rem, 4vw, 3.4rem); }
    .both > div { display: grid; grid-template-rows: auto auto 1fr auto; gap: 1rem; padding-top: 1.4rem; border-top: 3px solid var(--live); }
    .both h3 { font-size: clamp(1.6rem, 1.2rem + 1.2vw, 2.3rem); letter-spacing: -0.03em; line-height: 1.1; }
    .both p { max-width: 46ch; color: var(--ink-soft); }
    ul { list-style: none; }
    li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
    li a { color: inherit; font-weight: 640; text-decoration-color: var(--live); }
    li span { color: var(--ink-soft); }
    li span + a { flex: none; }
    @media (max-width: 899px) { .both { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Paths {
  protected readonly product = SITE.product;
  protected readonly ready = READY;
  protected readonly built = BUILT;
}
