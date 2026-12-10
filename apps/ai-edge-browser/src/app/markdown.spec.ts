import { TestBed } from '@angular/core/testing';

import { MarkdownView, renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('renders a fenced block as code', () => {
    const html = renderMarkdown(
      '```python\ndef reverse_string(s):\n    return s[::-1]\n```',
    );

    expect(html).toContain('<pre>');
    expect(html).toContain('<code');
    expect(html).toContain('reverse_string');
    expect(html).not.toContain('```');
  });

  it('renders prose as html and drops script tags', () => {
    const html = renderMarkdown('Hello\n\n<script>alert(1)</script>');

    expect(html).toContain('<p>Hello</p>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('alert(1)');
  });
});

describe('MarkdownView', () => {
  it('shows the code block in the page', async () => {
    await TestBed.configureTestingModule({
      imports: [MarkdownView],
    }).compileComponents();

    const fixture = TestBed.createComponent(MarkdownView);
    fixture.componentRef.setInput(
      'data',
      '```python\ndef reverse_string(s):\n    return s[::-1]\n```',
    );
    await fixture.whenStable();

    const code = fixture.nativeElement.querySelector('pre code');
    expect(code?.textContent).toContain('return s[::-1]');
    expect(fixture.nativeElement.textContent).not.toContain('```');
  });
});
