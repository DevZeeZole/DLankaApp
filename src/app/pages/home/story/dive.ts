const clamp = (x: number): number => Math.max(0, Math.min(1, x));
export const smooth = (x: number): number => { const k = clamp(x); return k * k * (3 - 2 * k); };

/** The way from the first screen into the first chapter. The hero is taller than the screen by its length (home.scss). */
export class Dive {
  /** Must be the same condition as in home.scss. */
  private readonly allowed = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)');
  constructor(private readonly page: HTMLElement, private readonly hero: HTMLElement) {}

  /** Not without the picture: then the page is an ordinary one. */
  get on(): boolean { return this.allowed.matches && !this.page.classList.contains('flat'); }
  /** Pixels still to scroll. */
  left(): number { const box = this.hero.getBoundingClientRect(); return Math.max(0, box.bottom - innerHeight); }
  /** 0 on the first screen, 1 in chapter one. */
  at(): number {
    if (!this.on) return 0;
    const box = this.hero.getBoundingClientRect();
    return clamp(-box.top / (box.height - innerHeight));
  }
}
