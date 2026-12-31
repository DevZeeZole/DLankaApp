import { ARTICLE_SECTIONS, MODULES, SERVICES, SOLUTIONS } from '../../../content/catalog';
import { N } from './forms';
import { PLACES } from './places';

describe('objects of the other pages', () => {
  it('exist for every module, industry and rating', () => {
    const names = [...[...MODULES, ...SOLUTIONS].map((item) => item.slug), 'journal', 'work', ...[0, 1, 2, 3, 4, 5].map((k) => `stars-${k}`)];
    expect(Object.keys(PLACES).sort()).toEqual([...names].sort());
    expect(ARTICLE_SECTIONS.length).toBe(2);
  });
  it('are all built from the same number of blades, and have names of their own', () => {
    for (const [name, form] of Object.entries(PLACES)) {
      const blades = form.make();
      expect(blades.length, name).toBe(N);
      expect(blades.every((b) => [...b.p, ...b.X, ...b.Y, ...b.s, ...b.c].every(Number.isFinite)), name).toBe(true);
      expect(SERVICES.some((service) => service.slug === name), name).toBe(false);
    }
  });
});
