import { Injectable, NgZone, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Blades } from './blades';
import type { SceneState } from './formations';
import { FormName } from './looks';

/** A section that shows the blades behind its text. See the appStage directive. */
export interface Stage {
  readonly element: HTMLElement;
  form(): FormName;
  name(): string;
  layout(): SceneState['layout'];
  zoom(): number;
}

/** One picture for the whole website. Sections, the menu, the till and the forms tell it what to show. */
@Injectable({ providedIn: 'root' })
export class Scene {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly zone = inject(NgZone);
  private readonly stages = new Set<Stage>();
  private blades?: Blades;
  private queued = 0;
  /** Loads the picture. Kept until the first section that needs it comes near. */
  private start?: () => void;
  private sales = 0;

  readonly state: SceneState = { form: 'ring', module: 1, partners: [], hover: -1, progress: 0, filled: 0, px: 0, py: 0, layout: 'side', zoom: 1 };
  /** The section on the screen now, or null between scenes. */
  readonly current = signal<Stage | null>(null);
  readonly form = computed(() => this.current()?.form());
  /** Name shown in the navigation. */
  readonly place = computed(() => this.current()?.name() ?? '');
  /** Scroll position through the current section, 0 to 1. */
  readonly progress = signal(0);
  /** Module to light up: chosen on the page or pointed at in the menu. */
  readonly module = signal(1);
  readonly hover = signal(-1);
  /** Step of the sale travelling around the ring (0 to 3), or -1. */
  readonly saleStep = signal(-1);
  readonly calm = this.browser && matchMedia('(prefers-reduced-motion: reduce)').matches;

  add(stage: Stage): void { this.stages.add(stage); this.look(); }
  remove(stage: Stage): void { this.stages.delete(stage); this.look(); }
  /** After a stage changes its shape. */
  refresh(): void { this.look(); }

  /** Follows the scroll position and the pointer, with or without a picture. */
  track(): void {
    this.zone.runOutsideAngular(() => {
      addEventListener('scroll', () => this.look(), { passive: true });
      addEventListener('resize', () => this.look());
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
  draw(canvas: HTMLCanvasElement, view: HTMLElement, onFrame: (blades: Blades) => void): void {
    this.start = () => void this.load(canvas, view, onFrame);
    this.update();
  }

  private async load(canvas: HTMLCanvasElement, view: HTMLElement, onFrame: (blades: Blades) => void): Promise<void> {
    const { Blades } = await import('./blades');
    this.zone.runOutsideAngular(() => {
      this.update();
      const begin = (still: boolean) => {
        this.blades?.destroy();
        this.blades = new Blades(canvas, view, this.state, still);
        this.blades.onFrame = () => onFrame(this.blades!);
      };
      try { begin(this.calm); } catch { return; }
      document.documentElement.classList.add('scene-on');
      view.addEventListener('blades-too-slow', () => { begin(true); this.update(); }, { once: true });
      this.update();
    });
  }

  setModule(module: number, partners: readonly number[] = []): void {
    this.state.module = module;
    this.state.partners = partners;
    this.module.set(module);
    this.look();
  }
  setHover(module: number): void { this.state.hover = module; this.hover.set(module); this.look(); }
  setFilled(part: number): void { this.state.filled = part; this.look(); }
  nudge(module: number): void { this.blades?.nudge(module, 0.5); }

  /** Sends a sale around the ring. saleStep follows it from module to module. */
  sell(): void {
    const pace = 950, began = performance.now(), id = ++this.sales;
    let step = -1;
    const reach = (n: number) => { while (step < n) { step++; this.saleStep.set(step); this.blades?.nudge(step, 1); } };
    const tick = () => {
      if (id !== this.sales) return; // a newer sale took over
      const at = (performance.now() - began) / pace;
      if (this.blades) this.blades.sale = at < 4 ? at : null;
      reach(this.calm ? 3 : Math.min(3, Math.floor(at)));
      if (at < 6) requestAnimationFrame(tick);
      else this.saleStep.set(-1);
    };
    tick();
  }

  private look(): void {
    if (!this.browser || this.queued) return;
    this.queued = requestAnimationFrame(() => { this.queued = 0; this.update(); });
  }

  /** Finds the section that fills most of the screen. */
  private update(): void {
    const tall = innerHeight;
    let best: Stage | null = null, most = 0, visible = false, near = false;
    for (const stage of this.stages) {
      const box = stage.element.getBoundingClientRect(), seen = Math.min(box.bottom, tall) - Math.max(box.top, 0);
      if (seen > 0) visible = true;
      if (seen > -1.5 * tall) near = true;
      if (seen > most) { most = seen; best = stage; }
      // Text of a pinned section fades while the next one takes over, so two skies never share one text colour.
      const pinned = stage.element.firstElementChild as HTMLElement | null;
      if (pinned?.classList.contains('pin')) {
        const enter = 1.25 - box.top / (tall * 0.42), leave = (box.bottom - tall * 0.5) / (tall * 0.28);
        pinned.style.opacity = String(Math.max(0, Math.min(1, enter, leave)));
      }
    }
    if (best) {
      const box = best.element.getBoundingClientRect(), way = box.height - tall;
      const progress = way > 0 ? Math.max(0, Math.min(1, -box.top / way)) : 1;
      this.state.form = best.form();
      this.state.layout = best.layout();
      this.state.zoom = best.zoom();
      this.state.progress = progress;
      if (Math.abs(progress - this.progress()) > 0.004 || progress === 0 || progress === 1) this.progress.set(progress);
    }
    if (best !== this.current()) this.current.set(best);
    this.blades?.run(visible && !document.hidden);
    if (near) { this.start?.(); this.start = undefined; }
  }
}
