import { Component, ViewEncapsulation, computed, input } from '@angular/core';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

export function renderMarkdown(source: string): string {
  const parsed = marked.parse(source, { async: false, gfm: true }) as string;
  return DOMPurify.sanitize(parsed);
}

@Component({
  selector: 'app-markdown',
  encapsulation: ViewEncapsulation.None,
  template: `<div class="md" [innerHTML]="html()"></div>`,
  styles: `
    app-markdown {
      display: block;
      min-width: 0;
      max-width: 100%;
    }

    app-markdown .md {
      overflow-wrap: anywhere;
    }

    app-markdown .md :is(p, ul, ol, pre, blockquote, table) {
      margin: 0.55em 0;
    }

    app-markdown .md :first-child {
      margin-top: 0;
    }

    app-markdown .md :last-child {
      margin-bottom: 0;
    }

    app-markdown .md :is(h1, h2, h3, h4) {
      margin: 0.8em 0 0.35em;
      font-size: 1rem;
      line-height: 1.3;
    }

    app-markdown .md :is(ul, ol) {
      padding-left: 1.2rem;
    }

    app-markdown .md a {
      color: var(--blue-d);
    }

    app-markdown .md code {
      padding: 0.1em 0.35em;
      border-radius: 6px;
      background: rgb(32 33 36 / 8%);
      font-size: 0.86em;
    }

    app-markdown .md pre {
      overflow: auto;
      padding: 12px 14px;
      border-radius: 12px;
      background: #1e1e1e;
      color: #d4d4d4;
    }

    app-markdown .md pre code {
      padding: 0;
      border-radius: 0;
      background: transparent;
      color: inherit;
      font-size: 0.82rem;
    }

    app-markdown .md blockquote {
      padding-left: 0.8rem;
      border-left: 3px solid var(--line);
      color: var(--muted);
    }

    app-markdown .md table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }

    app-markdown .md :is(th, td) {
      padding: 6px 8px;
      border: 1px solid var(--line);
      text-align: left;
    }
  `,
})
export class MarkdownView {
  readonly data = input('');
  protected readonly html = computed(() => renderMarkdown(this.data()));
}
