import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { moduleName } from '../../content/catalog';
import { TillStore } from '../till-store';
import type { Blades } from './blades';
import { RING } from './looks';
import { Scene } from './scene';

/** The picture behind the page, with labels that follow the modules. Everything said here is also in the page text. */
@Component({
  selector: 'app-scene-view',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <canvas #canvas></canvas>
    <svg [class.on]="form() === 'eco'">@for (i of ring; track i) { <path /> }</svg>
    <ul [class.on]="labels()" [class.live]="live()">
      @for (slug of ring; track slug; let i = $index) {
        <li [class.hit]="live() ? scene.saleStep() === i : scene.module() === i && form() === 'eco'" [class.past]="scene.saleStep() > i">
          {{ name(slug) }}
          @if (live()) {
            @switch (slug) {
              @case ('point-of-sale') { <b>{{ till.total() ? (till.total() | number) + ' to pay' : till.paid() ? (till.paid() | number) + ' paid' : 'Ready' }}</b> }
              @case ('inventory') { <b>{{ till.shown().name }}, {{ till.shownStock() }} left</b> }
              @case ('e-commerce') { <b>{{ till.shownStock() ? till.shownStock() + ' available' : 'Sold out' }}</b> }
              @case ('production') { <b>Planner sees {{ till.shownStock() }}</b> }
            }
          }
        </li>
      }
    </ul>
  `,
  styles: `
    :host { position: fixed; z-index: 0; inset: 0; height: 100lvh; overflow: hidden; background: linear-gradient(#0a3459, #8cc8e6 72%); }
    /* Darkens the side with the words, so they stay easy to read over the blades. */
    :host::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(var(--shade, 0 0 0)) 24%, rgb(var(--shade, 0 0 0) / 0.75) 38%, rgb(var(--shade, 0 0 0) / 0) 56%); opacity: var(--shade-on, 0); }
    @media (max-width: 900px) { :host::after { background: linear-gradient(0deg, rgb(var(--shade, 0 0 0)) 50%, rgb(var(--shade, 0 0 0) / 0) 70%); } }
    @media (max-width: 900px) and (max-height: 740px) { :host::after { background: linear-gradient(0deg, rgb(var(--shade, 0 0 0)) 68%, rgb(var(--shade, 0 0 0) / 0) 92%); } }
    canvas, svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    svg, ul { z-index: 1; opacity: 0; transition: opacity 0.5s; }
    svg.on, ul.on { opacity: 1; }
    path { fill: none; stroke: #e8401f; stroke-width: 2.5; stroke-dasharray: 3 8; stroke-linecap: round; }
    ul { position: absolute; inset: 0; list-style: none; }
    li { position: absolute; left: 0; top: 0; padding: 0.3rem 0.7rem 0.4rem; border-left: 3px solid #9fd3ee; background: #082a49e0; color: #fff; font-size: 0.875rem; font-weight: 600; line-height: 1.35; white-space: nowrap; transition: border-color 0.3s, opacity 0.3s; }
    li b { display: block; color: #cfe6f4; font-weight: 500; }
    .hit { border-color: var(--live); }
    .hit b { color: #fff; font-weight: 700; }
    @media (max-width: 900px) { li:not(.hit), ul:not(.live) li { opacity: 0; } }
    @media (prefers-reduced-motion: no-preference) { path { animation: flow 0.9s linear infinite; } }
    @keyframes flow { to { stroke-dashoffset: -22; } }
  `,
})
export class SceneView {
  protected readonly scene = inject(Scene);
  protected readonly till = inject(TillStore);
  protected readonly ring = RING;
  protected readonly name = moduleName;
  protected readonly form = this.scene.form;
  /** Names of the modules. Not on a stage with a list, which needs the room. */
  protected readonly labels = computed(() => this.form() === 'eco' || (this.form() === 'ring' && this.scene.current()?.layout() === 'side'));
  /** The till is on the screen, so the labels show its numbers. */
  protected readonly live = computed(() => this.form() === 'ring' && this.scene.current()?.element.id === 'start');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const view = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      this.scene.track();
      const labels = view.querySelectorAll('li'), lines = view.querySelectorAll('path');
      const begin = () => this.scene.draw(this.canvas().nativeElement, view, (blades) => this.follow(blades, labels, lines));
      // The page comes first. Older Safari has no requestIdleCallback.
      if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 1500 });
      else setTimeout(begin, 300);
    });
  }

  private follow(blades: Blades, labels: NodeListOf<HTMLElement>, lines: NodeListOf<SVGPathElement>): void {
    const { form, module, partners } = this.scene.state;
    if (form !== 'ring' && form !== 'eco') return;
    labels.forEach((label, i) => {
      const [x, y] = form === 'ring' ? blades.overRing(i) : blades.overSpot(i, true);
      const inside = Math.max(80, Math.min(blades.width - 80, x)); // no label is wider than 160 pixels
      label.style.transform = `translate(calc(${inside.toFixed(1)}px - 50%), calc(${y.toFixed(1)}px - 100%))`;
    });
    if (form !== 'eco') return;
    const [x, y] = blades.overSpot(module);
    lines.forEach((line, i) => {
      if (!partners.includes(i)) return line.removeAttribute('d');
      const [u, v] = blades.overSpot(i);
      line.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + u) / 2).toFixed(1)} ${(Math.min(y, v) - 90).toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)}`);
    });
  }
}
