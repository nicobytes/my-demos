import { Component, SecurityContext, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { marked } from 'marked';

@Component({
  selector: 'app-markdown',
  template: `<div class="prose prose-invert max-w-none" [innerHTML]="html()"></div>`,
})
export class MarkdownView {
  private readonly sanitizer = inject(DomSanitizer);
  readonly data = input<string>('');

  readonly html = computed(() => {
    const parsed = marked.parse(this.data(), { async: false }) as string;
    return this.sanitizer.sanitize(SecurityContext.HTML, parsed) ?? '';
  });
}
