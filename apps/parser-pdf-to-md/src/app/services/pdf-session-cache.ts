import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service } from '@angular/core';

const DB_NAME = 'parse-dual-pdfs';
const DB_VERSION = 1;
const STORE = 'pdfs';

interface PdfRecord {
  id: string;
  blob: Blob;
  fileName: string;
  type: string;
}

@Service()
export class PdfSessionCache {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly urls = new Map<string, string>();
  private dbPromise: Promise<IDBDatabase> | null = null;

  async store(id: string, file: File): Promise<string> {
    this.revoke(id);
    const url = URL.createObjectURL(file);
    this.urls.set(id, url);

    try {
      const db = await this.openDb();
      await this.idbRequest(
        db
          .transaction(STORE, 'readwrite')
          .objectStore(STORE)
          .put({
            id,
            blob: file,
            fileName: file.name,
            type: file.type || 'application/pdf',
          } satisfies PdfRecord),
      );
    } catch {
      // Quota / private mode — keep in-memory URL for this session.
    }

    return url;
  }

  async resolveUrl(id: string): Promise<string | null> {
    const cached = this.urls.get(id);
    if (cached) {
      return cached;
    }

    try {
      const db = await this.openDb();
      const record = (await this.idbRequest(
        db.transaction(STORE, 'readonly').objectStore(STORE).get(id),
      )) as PdfRecord | undefined;

      if (!record?.blob) {
        return null;
      }

      const url = URL.createObjectURL(record.blob);
      this.urls.set(id, url);
      return url;
    } catch {
      return null;
    }
  }

  async remove(id: string): Promise<void> {
    this.revoke(id);

    try {
      const db = await this.openDb();
      await this.idbRequest(
        db.transaction(STORE, 'readwrite').objectStore(STORE).delete(id),
      );
    } catch {
      // Ignore persistence failures.
    }
  }

  async pruneTo(ids: Iterable<string>): Promise<void> {
    const keep = new Set(ids);

    try {
      const db = await this.openDb();
      const allKeys = (await this.idbRequest(
        db.transaction(STORE, 'readonly').objectStore(STORE).getAllKeys(),
      )) as IDBValidKey[];

      const toDelete = allKeys.filter((key) => typeof key === 'string' && !keep.has(key));
      if (toDelete.length === 0) {
        return;
      }

      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      for (const key of toDelete) {
        if (typeof key === 'string') {
          this.revoke(key);
        }
        store.delete(key);
      }
      await this.idbTransactionDone(tx);
    } catch {
      // Ignore persistence failures.
    }
  }

  private openDb(): Promise<IDBDatabase> {
    if (!isPlatformBrowser(this.platformId)) {
      return Promise.reject(new Error('IndexedDB unavailable on server'));
    }

    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE)) {
            db.createObjectStore(STORE, { keyPath: 'id' });
          }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
      });
    }

    return this.dbPromise;
  }

  private revoke(id: string): void {
    const previous = this.urls.get(id);
    if (previous) {
      URL.revokeObjectURL(previous);
      this.urls.delete(id);
    }
  }

  private idbRequest<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
    });
  }

  private idbTransactionDone(tx: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
    });
  }
}
