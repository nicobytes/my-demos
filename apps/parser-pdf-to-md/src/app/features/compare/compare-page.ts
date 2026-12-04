import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import {
  createIdlePanel,
  PanelState,
  RecentDocument,
  ViewMode,
} from '../../models/compare.model';
import { CloudflareMarkdownService } from '../../services/cloudflare-markdown';
import { PdfInspectorService } from '../../services/pdf-inspector';
import { PdfSessionCache } from '../../services/pdf-session-cache';
import { RecentDocumentsService } from '../../services/recent-documents';
import { Dropzone } from './dropzone';
import { PdfPreviewModal } from './pdf-preview-modal';
import { RecentSidebar } from './recent-sidebar';
import { ResultPanel } from './result-panel';

@Component({
  selector: 'app-compare-page',
  imports: [Dropzone, ResultPanel, RecentSidebar, PdfPreviewModal],
  template: `
    <div class="shell" [class.shell--active]="hasFile()">
      <app-recent-sidebar
        [items]="recentDocs.items()"
        (fileSelected)="onFileSelected($event)"
      />

      <div class="workspace">
        @if (hasFile()) {
          <header class="topbar">
            <div class="topbar__file">
              <p class="topbar__eyebrow">Side-by-side compare</p>
              <h2 class="topbar__title">{{ activeFileName() }}</h2>
            </div>

            <div class="toggle" role="group" aria-label="Compare view mode">
              <button
                type="button"
                class="toggle__btn"
                [class.toggle__btn--active]="viewMode() === 'preview'"
                (click)="setViewMode('preview')"
              >
                Preview
              </button>
              <button
                type="button"
                class="toggle__btn"
                [class.toggle__btn--active]="viewMode() === 'raw'"
                (click)="setViewMode('raw')"
              >
                Raw
              </button>
            </div>

            <div class="topbar__actions">
              <button
                type="button"
                class="ghost-btn"
                [disabled]="!activePdfUrl()"
                (click)="openPdfPreview()"
                [attr.title]="
                  activePdfUrl()
                    ? 'View original PDF'
                    : 'Upload this PDF again to preview the original'
                "
              >
                View original
              </button>
            </div>
          </header>
        } @else {
          <header class="empty-hero">
            <p class="topbar__eyebrow">PDF → Markdown lab</p>
            <h2 class="empty-hero__title">Drop a PDF to compare</h2>
            <p class="empty-hero__lede">
              Compare Firecrawl pdf-inspector against Cloudflare Workers AI.
            </p>
            <app-dropzone (fileSelected)="onFileSelected($event)" />
          </header>
        }

        @if (hasFile()) {
          <div class="compare compare--active">
            <app-result-panel
              #leftPanel
              title="PDF Inspector"
              glyph="PI"
              accent="pi"
              [state]="pdfInspector()"
            />
            <app-result-panel
              #rightPanel
              title="Cloudflare MD"
              glyph="CF"
              accent="cf"
              [state]="cloudflare()"
            />
          </div>
        }
      </div>
    </div>

    <app-pdf-preview-modal
      [open]="pdfPreviewOpen()"
      [src]="activePdfUrl()"
      [fileName]="activeFileName() || 'document.pdf'"
      (closed)="pdfPreviewOpen.set(false)"
    />
  `,
  styles: `
    :host {
      display: block;
      height: 100dvh;
      overflow: hidden;
    }

    .shell {
      display: grid;
      grid-template-columns: 240px minmax(0, 1fr);
      height: 100dvh;
      overflow: hidden;
    }

    .workspace {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      height: 100dvh;
      padding: 1rem 1.15rem 1.15rem;
      gap: 0.85rem;
      overflow: hidden;
    }

    .topbar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 0.75rem 1rem;
      flex: 0 0 auto;
      padding: 0.35rem 0.15rem;
    }

    .topbar__file {
      min-width: 0;
      display: grid;
      gap: 0.15rem;
      justify-self: start;
    }

    .topbar__eyebrow {
      margin: 0;
      color: var(--mist);
      font-size: 0.7rem;
      font-weight: 650;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    .topbar__title {
      margin: 0;
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--paper);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .topbar__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: 0.65rem;
      justify-self: end;
    }

    .ghost-btn {
      border: 1px solid var(--line);
      border-radius: 0.5rem;
      padding: 0.45rem 0.85rem;
      background: transparent;
      color: var(--paper);
      font-size: 0.82rem;
      font-weight: 650;
      cursor: pointer;
      white-space: nowrap;
    }

    .ghost-btn:hover:not(:disabled),
    .ghost-btn:focus-visible {
      border-color: color-mix(in srgb, var(--accent) 55%, var(--line));
      outline: none;
    }

    .ghost-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .toggle {
      display: inline-flex;
      justify-self: center;
      padding: 0.2rem;
      border: 1px solid var(--line);
      border-radius: 0.7rem;
      background: color-mix(in srgb, var(--ink) 45%, transparent);
    }

    .toggle__btn {
      border: 0;
      border-radius: 0.55rem;
      padding: 0.55rem 1.25rem;
      background: transparent;
      color: var(--mist);
      font: inherit;
      font-size: 0.95rem;
      font-weight: 650;
      cursor: pointer;
      min-width: 6.5rem;
    }

    .toggle__btn--active {
      background: color-mix(in srgb, var(--accent) 22%, transparent);
      color: var(--paper);
    }

    .toggle__btn:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 1px;
    }

    @media (max-width: 899px) {
      .topbar {
        grid-template-columns: 1fr;
        justify-items: stretch;
      }

      .toggle {
        justify-self: stretch;
        width: 100%;
      }

      .toggle__btn {
        flex: 1;
      }

      .topbar__actions {
        justify-self: stretch;
        justify-content: flex-start;
      }
    }

    .empty-hero {
      display: grid;
      gap: 0.55rem;
      max-width: 40rem;
      margin: auto;
      width: min(40rem, 100%);
      padding: 1rem 0 0;
    }

    .empty-hero__title {
      margin: 0;
      font-size: clamp(1.8rem, 4vw, 2.4rem);
      font-weight: 700;
      letter-spacing: -0.04em;
      color: var(--paper);
    }

    .empty-hero__lede {
      margin: 0 0 0.5rem;
      color: var(--mist);
      font-size: 1rem;
      line-height: 1.5;
    }

    .compare {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0.85rem;
      flex: 1;
      min-height: 0;
      width: 100%;
    }

    .compare > * {
      min-width: 0;
      min-height: 0;
      max-width: 100%;
      height: 100%;
    }

    @media (min-width: 960px) {
      .compare--active {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        align-items: stretch;
      }
    }

    @media (max-width: 899px) {
      :host,
      .shell,
      .workspace {
        height: auto;
        min-height: 100dvh;
        overflow: visible;
      }

      .shell {
        grid-template-columns: 1fr;
        overflow: auto;
      }

      .workspace {
        overflow: visible;
      }

      .compare--active {
        min-height: 28rem;
      }

      .compare > * {
        height: auto;
        min-height: 22rem;
      }
    }
  `,
})
export class ComparePage {
  private readonly pdfInspectorApi = inject(PdfInspectorService);
  private readonly cloudflareApi = inject(CloudflareMarkdownService);
  private readonly pdfCache = inject(PdfSessionCache);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly recentDocs = inject(RecentDocumentsService);

  private readonly leftPanel = viewChild<ResultPanel>('leftPanel');
  private readonly rightPanel = viewChild<ResultPanel>('rightPanel');
  private syncingScroll = false;

  protected readonly hasFile = signal(false);
  protected readonly activeId = signal<string | null>(null);
  protected readonly activeFileName = signal<string | null>(null);
  protected readonly viewMode = signal<ViewMode>('preview');
  protected readonly pdfInspector = signal<PanelState>(createIdlePanel());
  protected readonly cloudflare = signal<PanelState>(createIdlePanel());
  protected readonly pdfPreviewOpen = signal(false);
  protected readonly activePdfUrl = signal<string | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadDocument(id);
        return;
      }
      this.resetHomeState();
    });

    effect((onCleanup) => {
      if (!this.hasFile()) {
        return;
      }

      // Re-bind when panels mount or content/status changes.
      this.pdfInspector();
      this.cloudflare();
      const left = this.leftPanel();
      const right = this.rightPanel();
      if (!left || !right) {
        return;
      }

      const leftEl = left.scrollElement();
      const rightEl = right.scrollElement();
      if (!leftEl || !rightEl) {
        return;
      }

      const onLeftScroll = () => this.mirrorScroll(leftEl, rightEl);
      const onRightScroll = () => this.mirrorScroll(rightEl, leftEl);
      leftEl.addEventListener('scroll', onLeftScroll, { passive: true });
      rightEl.addEventListener('scroll', onRightScroll, { passive: true });

      onCleanup(() => {
        leftEl.removeEventListener('scroll', onLeftScroll);
        rightEl.removeEventListener('scroll', onRightScroll);
      });
    });
  }

  protected setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
    this.pdfInspector.update((state) => ({ ...state, viewMode: mode }));
    this.cloudflare.update((state) => ({ ...state, viewMode: mode }));
  }

  protected openPdfPreview(): void {
    this.pdfPreviewOpen.set(true);
  }

  private mirrorScroll(source: HTMLElement, target: HTMLElement): void {
    if (this.syncingScroll) {
      return;
    }

    const sourceMax = source.scrollHeight - source.clientHeight;
    const targetMax = target.scrollHeight - target.clientHeight;
    if (sourceMax <= 0 || targetMax <= 0) {
      return;
    }

    const ratio = source.scrollTop / sourceMax;
    this.syncingScroll = true;
    target.scrollTop = ratio * targetMax;
    requestAnimationFrame(() => {
      this.syncingScroll = false;
    });
  }

  protected async onFileSelected(file: File): Promise<void> {
    this.hasFile.set(true);
    this.activeId.set(null);
    this.activeFileName.set(file.name);
    this.activePdfUrl.set(null);
    this.pdfPreviewOpen.set(false);
    const mode = this.viewMode();
    this.pdfInspector.update((state) => ({
      ...state,
      status: 'loading',
      markdown: '',
      error: null,
      viewMode: mode,
    }));
    this.cloudflare.update((state) => ({
      ...state,
      status: 'loading',
      markdown: '',
      error: null,
      viewMode: mode,
    }));

    const [left, right] = await Promise.allSettled([
      this.pdfInspectorApi.convert(file),
      this.cloudflareApi.convert(file),
    ]);

    this.applyResult(this.pdfInspector, left);
    this.applyResult(this.cloudflare, right);

    const doc = this.recentDocs.save({
      fileName: file.name,
      pdfInspector: {
        markdown: this.pdfInspector().markdown,
        error: this.pdfInspector().error,
      },
      cloudflare: {
        markdown: this.cloudflare().markdown,
        error: this.cloudflare().error,
      },
    });

    const pdfUrl = await this.pdfCache.store(doc.id, file);
    this.activePdfUrl.set(pdfUrl);
    await this.router.navigate(['/compare', doc.id]);
  }

  private loadDocument(id: string): void {
    const item = this.recentDocs.getById(id);
    if (!item) {
      void this.router.navigateByUrl('/');
      return;
    }

    this.applyDocument(item);
  }

  private applyDocument(item: RecentDocument): void {
    this.hasFile.set(true);
    this.activeId.set(item.id);
    this.activeFileName.set(item.fileName);
    this.activePdfUrl.set(null);
    this.pdfPreviewOpen.set(false);
    const mode = this.viewMode();

    this.pdfInspector.set({
      status: item.pdfInspector.error && !item.pdfInspector.markdown ? 'error' : 'ready',
      markdown: item.pdfInspector.markdown,
      error: item.pdfInspector.error,
      viewMode: mode,
    });
    this.cloudflare.set({
      status: item.cloudflare.error && !item.cloudflare.markdown ? 'error' : 'ready',
      markdown: item.cloudflare.markdown,
      error: item.cloudflare.error,
      viewMode: mode,
    });

    void this.pdfCache.resolveUrl(item.id).then((url) => {
      if (this.activeId() === item.id) {
        this.activePdfUrl.set(url);
      }
    });
  }

  private resetHomeState(): void {
    this.hasFile.set(false);
    this.activeId.set(null);
    this.activeFileName.set(null);
    this.activePdfUrl.set(null);
    this.pdfPreviewOpen.set(false);
    const mode = this.viewMode();
    this.pdfInspector.set({ ...createIdlePanel(), viewMode: mode });
    this.cloudflare.set({ ...createIdlePanel(), viewMode: mode });
  }

  private applyResult(
    target: ReturnType<typeof signal<PanelState>>,
    outcome: PromiseSettledResult<{ markdown: string; error?: string; pdfType?: string }>,
  ): void {
    if (outcome.status === 'fulfilled') {
      const { markdown, error } = outcome.value;
      target.update((state) => ({
        ...state,
        status: error && !markdown ? 'error' : 'ready',
        markdown: markdown ?? '',
        error: error ?? null,
      }));
      return;
    }

    const message = this.toErrorMessage(outcome.reason);
    target.update((state) => ({
      ...state,
      status: 'error',
      markdown: '',
      error: message,
    }));
  }

  private toErrorMessage(reason: unknown): string {
    if (reason instanceof HttpErrorResponse) {
      const body = reason.error as { error?: string } | string | null;
      if (typeof body === 'string' && body.trim()) {
        return body;
      }
      if (body && typeof body === 'object' && body.error) {
        return body.error;
      }
      return reason.message || `Request failed (${reason.status})`;
    }

    if (reason instanceof Error) {
      return reason.message;
    }

    return 'Conversion failed.';
  }
}
