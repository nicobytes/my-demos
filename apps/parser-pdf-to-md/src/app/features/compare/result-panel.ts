import { Component, computed, ElementRef, input, viewChild } from '@angular/core';

import { PanelState } from '../../models/compare.model';
import { MarkdownView } from './markdown-view';

export type LensAccent = 'pi' | 'cf';

@Component({
  selector: 'app-result-panel',
  imports: [MarkdownView],
  template: `
    <section
      class="panel"
      [class.panel--pi]="accent() === 'pi'"
      [class.panel--cf]="accent() === 'cf'"
      [attr.aria-labelledby]="headingId()"
    >
      <header class="panel__header">
        <div class="panel__identity">
          <span class="panel__glyph" aria-hidden="true">{{ glyph() }}</span>
          <h2 class="panel__title" [id]="headingId()">{{ title() }}</h2>
        </div>
      </header>

      <div #scrollBody class="panel__body">
        @switch (state().status) {
          @case ('idle') {
            <div class="state">
              <p>Waiting for a PDF.</p>
            </div>
          }
          @case ('loading') {
            <div class="state state--loading" aria-live="polite">
              <span class="spinner" aria-hidden="true"></span>
              <p>Converting to markdown…</p>
            </div>
          }
          @case ('error') {
            <div class="state state--error" role="alert">
              <p>{{ state().error || 'Conversion failed.' }}</p>
            </div>
          }
          @default {
            @if (state().error && !state().markdown) {
              <div class="state state--error" role="alert">
                <p>{{ state().error }}</p>
              </div>
            } @else {
              <app-markdown-view [markdown]="state().markdown" [mode]="state().viewMode" />
            }
          }
        }
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      width: 100%;
      max-width: 100%;
      min-height: 0;
      height: 100%;
    }

    .panel {
      --lens: var(--accent);
      display: flex;
      flex-direction: column;
      width: 100%;
      max-width: 100%;
      height: 100%;
      min-width: 0;
      min-height: 0;
      border: 1px solid var(--line);
      border-top: 2px solid var(--lens);
      border-radius: 0.85rem;
      overflow: hidden;
      background: var(--panel);
      box-shadow: 0 18px 50px color-mix(in srgb, #000 35%, transparent);
    }

    .panel--pi {
      --lens: var(--lens-pi);
    }

    .panel--cf {
      --lens: var(--lens-cf);
    }

    .panel__header {
      display: flex;
      align-items: center;
      flex: 0 0 auto;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--line);
      background: color-mix(in srgb, var(--ink) 40%, var(--panel));
    }

    .panel__identity {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      min-width: 0;
    }

    .panel__glyph {
      display: inline-grid;
      place-items: center;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 0.45rem;
      background: color-mix(in srgb, var(--lens) 18%, transparent);
      color: var(--lens);
      font-size: 0.8rem;
      font-weight: 700;
    }

    .panel__title {
      margin: 0;
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--paper);
    }

    .panel__body {
      flex: 1;
      min-height: 0;
      overflow: auto;
      position: relative;
    }

    .state {
      display: grid;
      place-items: center;
      gap: 0.75rem;
      height: 100%;
      min-height: 12rem;
      padding: 2rem;
      color: var(--mist);
      text-align: center;
    }

    .state p {
      margin: 0;
      max-width: 28ch;
    }

    .state--error {
      color: #ff9b9b;
    }

    .spinner {
      width: 1.5rem;
      height: 1.5rem;
      border-radius: 999px;
      border: 2px solid color-mix(in srgb, var(--lens) 25%, transparent);
      border-top-color: var(--lens);
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner {
        animation: none;
        border-top-color: var(--mist);
      }
    }
  `,
})
export class ResultPanel {
  private readonly scrollBody = viewChild<ElementRef<HTMLElement>>('scrollBody');

  readonly title = input.required<string>();
  readonly glyph = input('PD');
  readonly accent = input<LensAccent>('pi');
  readonly state = input.required<PanelState>();

  protected readonly headingId = computed(
    () => `panel-${this.title().toLowerCase().replace(/\s+/g, '-')}`,
  );

  scrollElement(): HTMLElement | null {
    return this.scrollBody()?.nativeElement ?? null;
  }
}
