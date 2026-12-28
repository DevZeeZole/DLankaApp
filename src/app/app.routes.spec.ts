import { routes } from './app.routes';
import { ARTICLE_PATHS, PAGE_PATHS, UNLISTED_PATHS } from './content/catalog';
import { MODULE_CONTENT } from './content/modules';
import { SERVICE_CONTENT } from './content/services';
import { SOLUTION_CONTENT } from './content/solutions';

describe('site pages', () => {
  it('has the same pages in the routes and in the sitemap / 404 list', () => {
    const routed = routes.map((route) => route.path).filter((path) => path !== '**');
    expect([...routed].sort()).toEqual([...PAGE_PATHS, ...UNLISTED_PATHS, ...ARTICLE_PATHS].sort());
  });

  it('gives each page its own search description of a useful length', () => {
    const all = [MODULE_CONTENT, SOLUTION_CONTENT, SERVICE_CONTENT].flatMap((group) => Object.values(group).map((page) => page.description));
    expect(new Set(all).size).toBe(all.length);
    for (const text of all) {
      expect(text.length, text).toBeGreaterThan(70);
      expect(text.length, text).toBeLessThanOrEqual(160);
    }
  });
});
