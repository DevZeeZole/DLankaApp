type Point = readonly [number, number];

/**
 * One line that runs from the first chapter to the send button. It is drawn as far as the visitor has read.
 * On wide screens it swings from side to side between the sections; on phones it runs along the edge.
 */
export class Thread {
  private length = 1;
  private readonly under: SVGPathElement;
  private readonly over: SVGPathElement;
  private readonly dot: SVGCircleElement;

  constructor(private readonly page: HTMLElement, private readonly svg: SVGSVGElement, private readonly wide: MediaQueryList) {
    [this.under, this.over] = svg.querySelectorAll('path');
    this.dot = svg.querySelector('circle')!;
  }

  /** Finds the way again. After every change of the layout. */
  lay(): void {
    const page = this.page.getBoundingClientRect(), width = page.width;
    const find = (selector: string) => this.page.querySelector<HTMLElement>(selector);
    const at = (element: Element, fx: number, fy: number): Point => {
      const r = element.getBoundingClientRect();
      return [r.left - page.left + r.width * fx, r.top - page.top + r.height * fy];
    };
    const story = find('.story'), button = find('#planner [type=submit]') ?? find('#start :is([type=submit], .actions .btn)') ?? find('#start');
    if (!button) return;
    const gutter = parseFloat(getComputedStyle(find('.wrap')!).paddingLeft), letter = find('#start .letter'), end: Point = [letter ? at(letter, 0, 0)[0] : at(button, 0, 0)[0], at(button, 0, 0.5)[1]];

    const ways: Point[][] = [];
    if (this.wide.matches) {
      const dawn = find('.dawn')!, all = [...this.page.querySelectorAll<HTMLElement>('.part, .sum, .beside')], last = button.closest<HTMLElement>('.part') ?? all.at(-1), sections = last ? all.slice(0, all.indexOf(last) + 1) : all;
      const side = at(find('.light .wrap')!, 0, 0)[0] + gutter * 0.45;
      let way: Point[] = [[width / 2, at(dawn, 0, 0.55)[1]]];
      if (story) {
        const middle = (at(find('.chapters')!, 1, 0)[0] + at(find('.show')!, 0, 0)[0]) / 2;
        way.unshift([middle, at(story, 0, 0)[1]], [middle, at(story, 0, 1)[1] - innerHeight * 0.3]);
      }
      let x = width / 2, left = false, before: HTMLElement | undefined;
      for (const section of sections) {
        // The question in the middle of the page interrupts the line.
        if (section.matches('.sum')) {
          if (before) way.push([x, at(before, 0, 1)[1] - 40]);
          way.push([width / 2, at(section, 0, 0)[1] + 10]);
          ways.push(way);
          way = [[x = width / 2, at(section, 0, 1)[1]]];
          before = undefined;
          continue;
        }
        const pad = parseFloat(getComputedStyle(section).paddingTop);
        if (before) way.push([x, at(before, 0, 1)[1] - pad * 0.9]);
        // The last section has the button on the left.
        x = section === last || left ? side : width - side;
        left = !left;
        way.push([x, at(section, 0, 0)[1] + pad * 0.85]);
        before = section;
      }
      ways.push([...way, [side, end[1]], end]);
    } else {
      const x = gutter * 0.4;
      ways.push([[x, story ? at(story, 0, 0)[1] : at(find('.dawn')!, 0, 0.55)[1]], [x, end[1]]]);
    }

    const d = ways.map((way) => way.map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = way[i - 1], half = (py + y) / 2;
      return `C${px} ${half} ${x} ${half} ${x} ${y}`;
    }).join('')).join('');
    this.svg.setAttribute('width', String(width));
    this.svg.setAttribute('height', String(page.height));
    this.under.setAttribute('d', d);
    this.over.setAttribute('d', d);
    this.length = this.over.getTotalLength();
    this.over.style.strokeDasharray = String(this.length);
    this.grow();
  }

  /** As much of the line as lies above the lower part of the screen. */
  grow(): void {
    if (this.length <= 1) return;
    const y = innerHeight * 0.62 - this.page.getBoundingClientRect().top;
    let from = 0, to = this.length;
    for (let i = 0; i < 16; i++) {
      const half = (from + to) / 2;
      if (this.over.getPointAtLength(half).y < y) from = half; else to = half;
    }
    this.over.style.strokeDashoffset = String(this.length - from);
    const { x, y: down } = this.over.getPointAtLength(from);
    this.dot.setAttribute('visibility', from > 1 ? 'visible' : 'hidden');
    this.dot.setAttribute('cx', String(x));
    this.dot.setAttribute('cy', String(down));
  }

  show(opacity: number): void { this.svg.style.opacity = String(opacity); }
}
