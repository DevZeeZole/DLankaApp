import { Marked } from 'marked';

// Same rules as src/app/shared/helpers/markdown.ts in ../DWings.Admin, so its preview matches this page.
// HTML typed into the text is shown as text. The result goes through Angular's [innerHTML] cleaning.
const marked = new Marked({
  renderer: {
    html: ({ text }) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    // The page title is the only h1.
    heading({ tokens, depth }) {
      const level = Math.max(2, depth);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
  },
});

export const markdownToHtml = (text: string): string => marked.parse(text, { async: false }) as string;
