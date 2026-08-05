import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-pdf-preview-modal',
  template: `
    <dialog #dialog class="modal" aria-labelledby="pdf-preview-title" (close)="closed.emit()">
      <div class="modal__chrome">
        <div class="modal__header">
          <div class="modal__titles">
            <p class="modal__eyebrow">Original PDF</p>
            <h2 id="pdf-preview-title" class="modal__title">{{ fileName() }}</h2>
          </div>
          <button
            type="button"
            class="modal__close"
            (click)="close()"
            aria-label="Close PDF preview"
          >
            Close
          </button>
        </div>

        @if (safeSrc(); as url) {
          <iframe
            class="modal__frame"
            [src]="url"
            [title]="'Original PDF preview: ' + fileName()"
          ></iframe>
        } @else {
          <div class="modal__empty">
            <p>
              Original PDF is not available for this recent entry. Upload the file again to preview
              it.
            </p>
          </div>
        }
      </div>
    </dialog>
  `,
  styles: `
    :host {
      display: contents;
    }

    .modal {
      width: min(1100px, calc(100vw - 2rem));
      height: min(860px, calc(100dvh - 2rem));
      max-width: calc(100vw - 2rem);
      max-height: calc(100dvh - 2rem);
      margin: auto;
      padding: 0;
      border: 1px solid var(--line);
      border-radius: 0.9rem;
      background: var(--panel);
      color: var(--paper);
      box-shadow: 0 28px 80px color-mix(in srgb, #000 55%, transparent);
    }

    .modal::backdrop {
      background: color-mix(in srgb, var(--ink) 72%, transparent);
      backdrop-filter: blur(4px);
    }

    .modal__chrome {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
    }

    .modal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex: 0 0 auto;
      padding: 0.9rem 1rem;
      border-bottom: 1px solid var(--line);
      background: color-mix(in srgb, var(--ink) 40%, var(--panel));
    }

    .modal__titles {
      min-width: 0;
      display: grid;
      gap: 0.15rem;
    }

    .modal__eyebrow {
      margin: 0;
      color: var(--mist);
      font-size: 0.7rem;
      font-weight: 650;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .modal__title {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .modal__close {
      border: 1px solid var(--line);
      border-radius: 0.5rem;
      padding: 0.45rem 0.8rem;
      background: transparent;
      color: var(--paper);
      font-size: 0.82rem;
      font-weight: 650;
      cursor: pointer;
    }

    .modal__close:hover,
    .modal__close:focus-visible {
      border-color: color-mix(in srgb, var(--accent) 55%, var(--line));
      outline: none;
    }

    .modal__frame {
      flex: 1;
      min-height: 0;
      width: 100%;
      border: 0;
      background: #0a101c;
    }

    .modal__empty {
      display: grid;
      place-items: center;
      flex: 1;
      padding: 2rem;
      color: var(--mist);
      text-align: center;
    }

    .modal__empty p {
      margin: 0;
      max-width: 36ch;
      line-height: 1.5;
    }
  `,
})
export class PdfPreviewModal {
  private readonly sanitizer = inject(DomSanitizer);

  readonly open = input(false);
  readonly src = input<string | null>(null);
  readonly fileName = input('document.pdf');
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly safeSrc = computed<SafeResourceUrl | null>(() => {
    const value = this.src();
    if (!value) {
      return null;
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(value);
  });

  constructor() {
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open()) {
        if (!el.open) {
          el.showModal();
        }
      } else if (el.open) {
        el.close();
      }
    });
  }

  protected close(): void {
    this.dialog().nativeElement.close();
    this.closed.emit();
  }
}
