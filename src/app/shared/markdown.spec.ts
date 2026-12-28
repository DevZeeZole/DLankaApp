import { markdownToHtml } from './markdown';

describe('markdownToHtml', () => {
  it('keeps the page title as the only h1', () => {
    expect(markdownToHtml('# One\n\n## Two\n\n### Three')).toBe('<h2>One</h2>\n<h2>Two</h2>\n<h3>Three</h3>\n');
  });

  it('shows typed HTML as text', () => {
    const html = markdownToHtml('Hi <img src=x onerror=alert(1)>\n\n<script>alert(1)</script>');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
  });
});
