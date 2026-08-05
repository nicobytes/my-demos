import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';

import { RecentDocument, RecentPanelSnapshot } from '../models/compare.model';
import { PdfSessionCache } from './pdf-session-cache';

const STORAGE_KEY = 'parse-dual.recent-v1';
const MAX_RECENT = 10;

@Service()
export class RecentDocumentsService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly pdfCache = inject(PdfSessionCache);
  private readonly itemsSignal = signal<RecentDocument[]>([]);

  readonly items = this.itemsSignal.asReadonly();

  constructor() {
    this.itemsSignal.set(this.read());
  }

  getById(id: string): RecentDocument | undefined {
    return this.itemsSignal().find((item) => item.id === id);
  }

  remove(id: string): void {
    const updated = this.itemsSignal().filter((item) => item.id !== id);
    if (updated.length === this.itemsSignal().length) {
      return;
    }
    this.itemsSignal.set(updated);
    this.write(updated);
    void this.pdfCache.remove(id);
  }

  save(input: {
    fileName: string;
    pdfInspector: RecentPanelSnapshot;
    cloudflare: RecentPanelSnapshot;
  }): RecentDocument {
    const existing = this.itemsSignal().find(
      (item) => item.fileName.toLowerCase() === input.fileName.toLowerCase(),
    );

    const next: RecentDocument = {
      id: existing?.id ?? crypto.randomUUID(),
      fileName: input.fileName,
      savedAt: Date.now(),
      pdfInspector: input.pdfInspector,
      cloudflare: input.cloudflare,
    };

    const filtered = this.itemsSignal().filter((item) => item.id !== next.id);
    const updated = [next, ...filtered].slice(0, MAX_RECENT);
    this.itemsSignal.set(updated);
    this.write(updated);
    void this.pdfCache.pruneTo(updated.map((item) => item.id));
    return next;
  }

  private read(): RecentDocument[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw) as RecentDocument[];
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.fileName === 'string' &&
            typeof item.savedAt === 'number',
        )
        .slice(0, MAX_RECENT);
    } catch {
      return [];
    }
  }

  private write(items: RecentDocument[]): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Quota or private mode — ignore persistence failures for the demo.
    }
  }
}
