import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';

const MAX_BYTES = 50 * 1024 * 1024;

@Component({
  selector: 'app-dropzone',
  host: {
    '[class.dropzone-host--compact]': 'compact()',
  },
  template: `
    <input
      #fileInput
      class="sr-only"
      type="file"
      accept="application/pdf,.pdf"
      (change)="onFileInput($event)"
    />

    @if (compact()) {
      <div
        class="dropzone dropzone--sidebar"
        [class.dropzone--active]="dragging()"
        role="button"
        tabindex="0"
        aria-label="Upload a PDF by drag and drop or click to browse"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
        (click)="openPicker()"
        (keydown.enter)="openPicker()"
        (keydown.space)="$event.preventDefault(); openPicker()"
      >
        <span class="dropzone__glyph" aria-hidden="true">+</span>
        <p class="dropzone__title">Drop PDF here</p>
        <p class="dropzone__hint">or click to browse</p>
        @if (localError()) {
          <p class="dropzone__error" role="alert">{{ localError() }}</p>
        }
      </div>
    } @else {
      <div
        class="dropzone"
        [class.dropzone--active]="dragging()"
        role="button"
        tabindex="0"
        aria-label="Upload a PDF by drag and drop or click to browse"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
        (click)="openPicker()"
        (keydown.enter)="openPicker()"
        (keydown.space)="$event.preventDefault(); openPicker()"
      >
        <div class="dropzone__icon" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect
              x="8"
              y="4"
              width="24"
              height="32"
              rx="3"
              stroke="currentColor"
              stroke-width="1.75"
            />
            <path
              d="M20 14v10M15.5 18.5 20 14l4.5 4.5"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>

        <p class="dropzone__title">Drag &amp; drop your PDF</p>
        <p class="dropzone__hint">or click to browse local files (Max 50MB)</p>

        @if (localError()) {
          <p class="dropzone__error" role="alert">{{ localError() }}</p>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      width: 100%;
    }

    :host.dropzone-host--compact {
      display: block;
      width: 100%;
      min-height: 5.5rem;
    }

    .dropzone {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      min-height: 14rem;
      padding: 2rem 1.5rem;
      border: 1.5px dashed var(--line);
      border-radius: 1rem;
      background:
        radial-gradient(
          120% 80% at 50% 0%,
          color-mix(in srgb, var(--accent) 14%, transparent),
          transparent 55%
        ),
        linear-gradient(180deg, color-mix(in srgb, var(--panel) 88%, #1a2740), var(--panel));
      color: var(--paper);
      text-align: center;
      cursor: pointer;
      transition:
        border-color 180ms ease,
        transform 180ms ease,
        box-shadow 180ms ease;
    }

    .dropzone:hover,
    .dropzone:focus-visible {
      border-color: color-mix(in srgb, var(--accent) 70%, var(--line));
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 25%, transparent);
      outline: none;
    }

    .dropzone--active {
      border-color: var(--accent);
      transform: translateY(-1px);
      box-shadow: 0 12px 40px color-mix(in srgb, var(--accent) 18%, transparent);
    }

    .dropzone__icon {
      color: color-mix(in srgb, var(--accent) 80%, var(--paper));
      margin-bottom: 0.35rem;
    }

    .dropzone__title {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 650;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .dropzone__hint {
      margin: 0;
      color: var(--mist);
      font-size: 0.92rem;
    }

    .dropzone__error {
      margin: 0.5rem 0 0;
      color: #ff8b8b;
      font-size: 0.88rem;
    }

    .dropzone--sidebar {
      min-height: 5.5rem;
      gap: 0.1rem;
      padding: 0.9rem 0.7rem;
      border-radius: 0.5rem;
      border: 1.5px dashed color-mix(in srgb, var(--accent) 55%, var(--line));
      background:
        linear-gradient(
          180deg,
          color-mix(in srgb, var(--accent) 16%, transparent),
          color-mix(in srgb, var(--panel) 80%, transparent)
        );
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 12%, transparent);
    }

    .dropzone--sidebar .dropzone__glyph {
      display: grid;
      place-items: center;
      width: 1.5rem;
      height: 1.5rem;
      margin-bottom: 0.15rem;
      border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 22%, transparent);
      color: var(--paper);
      font-size: 1.05rem;
      font-weight: 600;
      line-height: 1;
    }

    .dropzone--sidebar .dropzone__title {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      letter-spacing: 0.06em;
      color: var(--paper);
    }

    .dropzone--sidebar .dropzone__hint {
      font-size: 0.7rem;
      color: color-mix(in srgb, var(--mist) 90%, var(--paper));
    }

    .dropzone--sidebar .dropzone__error {
      margin: 0.25rem 0 0;
      font-size: 0.68rem;
    }

    .dropzone--sidebar:hover,
    .dropzone--sidebar:focus-visible {
      border-color: var(--accent);
      background:
        linear-gradient(
          180deg,
          color-mix(in srgb, var(--accent) 24%, transparent),
          color-mix(in srgb, var(--panel) 75%, transparent)
        );
    }

    .dropzone--sidebar.dropzone--active {
      transform: none;
      border-color: var(--accent);
      border-style: solid;
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 35%, transparent);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .dropzone {
        transition: none;
      }

      .dropzone--active {
        transform: none;
      }
    }
  `,
})
export class Dropzone {
  readonly compact = input(false);
  readonly fileSelected = output<File>();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly dragging = signal(false);
  protected readonly localError = signal<string | null>(null);

  protected openPicker(): void {
    this.fileInput().nativeElement.click();
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.accept(file);
    }
  }

  protected onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.accept(file);
    }
    input.value = '';
  }

  private accept(file: File): void {
    this.localError.set(null);

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      this.localError.set('Only PDF files are supported.');
      return;
    }

    if (file.size > MAX_BYTES) {
      this.localError.set('File is larger than 50MB.');
      return;
    }

    this.fileSelected.emit(file);
  }
}
