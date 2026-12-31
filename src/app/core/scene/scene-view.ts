import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { Scene } from './scene';

/** The picture behind the footer: the city at the end of every page. */
@Component({
  selector: 'app-scene-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `<canvas #canvas></canvas>`,
  styles: `
    :host { position: fixed; z-index: 0; inset: 0; height: 100lvh; overflow: hidden; background: linear-gradient(#0b1534, #2a4f9f 72%); }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  `,
})
export class SceneView {
  private readonly scene = inject(Scene);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const view = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      this.scene.track();
      const begin = () => this.scene.draw(this.canvas().nativeElement, view);
      // The page comes first. Older Safari has no requestIdleCallback.
      if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 1500 });
      else setTimeout(begin, 300);
    });
  }
}
