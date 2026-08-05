import { Component, computed, input } from '@angular/core';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

import { ViewMode } from '../../models/compare.model';

@Component({
  selector: 'app-markdown-view',
  template: `
    @if (mode() === 'raw') {
      <div class="raw" aria-label="Raw markdown">
        <div class="raw__gutter" aria-hidden="true">
          @for (line of lines(); track $index) {
            <span>{{ $index + 1 }}</span>
          }
        </div>
        <pre class="raw__code"><code>{{ markdown() }}</code></pre>
      </div>
    } @else {
      <div class="preview prose" [innerHTML]="safeHtml()"></div>
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      max-width: 100%;
    }

    .raw,
    .preview {
      max-width: 100%;
      animation: fade-in 220ms ease;
    }

    .raw {
      display: grid;
      grid-template-columns: auto 1fr;
      background: color-mix(in srgb, var(--ink) 55%, var(--panel));
      font-family: var(--font-mono);
      font-size: 0.82rem;
      line-height: 1.55;
    }

    .raw__gutter {
      display: flex;
      flex-direction: column;
      padding: 1rem 0.75rem 1rem 1rem;
      color: color-mix(in srgb, var(--mist) 70%, transparent);
      text-align: right;
      user-select: none;
      border-right: 1px solid var(--line);
      background: color-mix(in srgb, var(--ink) 35%, transparent);
    }

    .raw__code {
      margin: 0;
      padding: 1rem 1.1rem;
      white-space: pre-wrap;
      word-break: break-word;
      color: var(--paper);
    }

    .preview {
      padding: 1.25rem 1.35rem 1.75rem;
      color: var(--paper);
      font-family: var(--font-sans);
      font-size: 0.95rem;
      line-height: 1.65;
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--panel) 92%, #182338),
        var(--panel)
      );
    }

    :host ::ng-deep .prose :is(h1, h2, h3, h4) {
      margin: 1.1em 0 0.45em;
      line-height: 1.25;
      letter-spacing: -0.02em;
      font-weight: 650;
    }

    :host ::ng-deep .prose h1 {
      font-size: 1.45rem;
    }

    :host ::ng-deep .prose h2 {
      font-size: 1.2rem;
    }

    :host ::ng-deep .prose p {
      margin: 0.65em 0;
    }

    :host ::ng-deep .prose :is(ul, ol) {
      margin: 0.65em 0;
      padding-left: 1.25rem;
    }

    :host ::ng-deep .prose li + li {
      margin-top: 0.25rem;
    }

    :host ::ng-deep .prose code {
      font-family: var(--font-mono);
      font-size: 0.86em;
      padding: 0.1em 0.35em;
      border-radius: 0.3rem;
      background: color-mix(in srgb, var(--ink) 55%, transparent);
      color: #d7e4ff;
    }

    :host ::ng-deep .prose pre {
      overflow: auto;
      padding: 0.9rem 1rem;
      border-radius: 0.65rem;
      background: color-mix(in srgb, var(--ink) 70%, transparent);
      border: 1px solid var(--line);
    }

    :host ::ng-deep .prose pre code {
      padding: 0;
      background: transparent;
    }

    :host ::ng-deep .prose table {
      width: 100%;
      border-collapse: collapse;
      margin: 1rem 0;
      font-size: 0.88rem;
      table-layout: fixed;
    }

    :host ::ng-deep .prose :is(th, td) {
      border: 1px solid var(--line);
      padding: 0.45rem 0.65rem;
      text-align: left;
      word-break: break-word;
    }

    :host ::ng-deep .prose th {
      background: color-mix(in srgb, var(--accent) 12%, transparent);
    }

    :host ::ng-deep .prose a {
      color: var(--accent);
    }

    :host ::ng-deep .prose blockquote {
      margin: 0.85em 0;
      padding-left: 0.9rem;
      border-left: 3px solid color-mix(in srgb, var(--accent) 55%, var(--line));
      color: var(--mist);
    }

    @keyframes fade-in {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .raw,
      .preview {
        animation: none;
      }
    }
  `,
})
export class MarkdownView {
  readonly markdown = input('');
  readonly mode = input<ViewMode>('preview');

  protected readonly lines = computed(() => {
    const value = this.markdown();
    return value.length === 0 ? [''] : value.split('\n');
  });

  protected readonly safeHtml = computed(() => {
    const parsed = marked.parse(this.markdown(), { async: false }) as string;
    return DOMPurify.sanitize(parsed);
  });
}
