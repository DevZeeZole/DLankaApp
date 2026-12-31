import { Injectable, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Blades } from './blades';
import type { SceneState } from './formations';
import { FormName } from './looks';

/** A section that shows the blades behind its text. See the appStage directive. */
export interface Stage {
  readonly element: HTMLElement;
  form(): FormName;
}

/** Tells the picture behind the footer what the visitor sees of it. */
@Injectable({ providedIn: 'root' })
export class Scene {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly zone = inject(NgZone);
  private readonly stages = new Set<Stage>();
  private blades?: Blades;
  private queued = 0;
  /** Loads the picture. Kept until the section that needs it comes near. */
  private start?: () => void;
  private readonly state: SceneState = { form: 'skyline', progress: 0, px: 0, py: 0, below: 0 };
  private readonly calm = this.browser && matchMedia('(prefers-reduced-motion: reduce)').matches;

  add(stage: Stage): void { this.stages.add(stage); this.look(); }
  remove(stage: Stage): void { this.stages.delete(stage); this.look(); }

  /** Follows the scroll position and the pointer, with or without a picture. */
  track(): void {
    this.zone.runOutsideAngular(() => {
      addEventListener('scroll', () => this.look(), { passive: true });
      addEventListener('resize', () => this.look());
      // A section above that opens or closes also moves what is on the screen.
      new ResizeObserver(() => this.look()).observe(document.body);
      document.addEventListener('visibilitychange', () => this.update());
      addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        this.state.px = event.clientX / innerWidth - 0.5;
        this.state.py = event.clientY / innerHeight - 0.5;
      });
    });
    this.look();
  }

  /** Starts drawing. The code for it is loaded after the page is ready. Without WebGL the sections keep their own sky. */
  draw(canvas: HTMLCanvasElement, view: HTMLElement): void {
    this.start = () => void this.load(canvas, view);
    this.update();
  }

  private async load(canvas: HTMLCanvasElement, view: HTMLElement): Promise<void> {
    const { Blades } = await import('./blades');
    this.zone.runOutsideAngular(() => {
      this.update();
      const begin = (still: boolean) => {
        this.blades?.destroy();
        this.blades = new Blades(canvas, view, this.state, still);
      };
      try { begin(this.calm); } catch { return; }
      document.documentElement.classList.add('scene-on');
      view.addEventListener('blades-too-slow', () => { begin(true); this.update(); }, { once: true });
      this.update();
    });
  }

  private look(): void {
    if (!this.browser || this.queued) return;
    this.queued = requestAnimationFrame(() => { this.queued = 0; this.update(); });
  }

  /** Finds the section that fills most of the screen. */
  private update(): void {
    const tall = innerHeight;
    let best: Stage | null = null, most = 0, near = false;
    for (const stage of this.stages) {
      const box = stage.element.getBoundingClientRect(), seen = Math.min(box.bottom, tall) - Math.max(box.top, 0);
      if (seen > -1.5 * tall) near = true;
      if (seen > most) { most = seen; best = stage; }
    }
    if (best) {
      const box = best.element.getBoundingClientRect(), way = box.height - tall;
      this.state.form = best.form();
      this.state.below = Math.max(0, box.bottom - tall);
      this.state.progress = way > 0 ? Math.max(0, Math.min(1, -box.top / way)) : 1;
    }
    this.blades?.run(!!best && !document.hidden);
    if (near) { this.start?.(); this.start = undefined; }
  }
}
