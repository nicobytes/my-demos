import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import {
  Conversation,
  Engine,
  SamplerType,
  getOrLoadGlobalLiteRtLm,
  resolveModel,
  type ModelSource,
  type ResolvedModel,
} from '@litert-lm/core';

import { explainModelError, textOf } from './model-text';

export const GEMMA_4_E2B =
  'hf://litert-community/gemma-4-E2B-it-litert-lm';
const WASM_PATH = '/litert-lm/';
const CACHE_NAME = 'gemma-4-browser';
const TOKEN_KEY = 'gemma-4-browser-hf-token';

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface DownloadProgress {
  loadedBytes: number;
  totalBytes?: number;
  fromCache: boolean;
}

@Injectable({ providedIn: 'root' })
export class LitertService {
  readonly status = signal<'idle' | 'loading' | 'ready'>('idle');
  readonly answer = signal('');
  readonly error = signal<string | null>(null);
  readonly detail = signal('');
  readonly progress = signal<DownloadProgress | null>(null);
  readonly fromCache = signal(false);
  readonly offlineReady = signal(false);
  readonly tokensPerSecond = signal<number | null>(null);
  readonly webGpu = signal(false);
  readonly generating = signal(false);
  readonly messages = signal<ChatTurn[]>([]);
  conversation?: Conversation;

  private engine?: Engine;
  private accessToken = '';
  private stopRequested = false;
  private loadAbort: AbortController | null = null;
  private readonly destroyed = inject(DestroyRef);

  constructor() {
    this.accessToken = this.restoreToken();
    this.webGpu.set(hasWebGpu());
    this.destroyed.onDestroy(() => {
      this.loadAbort?.abort();
      void this.release();
    });
  }

  restoreToken(): string {
    try {
      return sessionStorage.getItem(TOKEN_KEY) ?? '';
    } catch {
      return '';
    }
  }

  rememberToken(token: string): void {
    this.accessToken = token.trim();
    try {
      if (this.accessToken) sessionStorage.setItem(TOKEN_KEY, this.accessToken);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      // Private mode can reject sessionStorage. The token still lives on the field.
    }
  }

  async load(model: string): Promise<void> {
    if (this.status() !== 'idle') return;
    if (!hasWebGpu()) {
      this.webGpu.set(false);
      this.error.set(
        'This browser has no WebGPU. Gemma 4 E2B needs it. Open this page in current Chrome or Edge.',
      );
      return;
    }

    this.error.set(null);
    this.progress.set(null);
    this.fromCache.set(false);
    this.offlineReady.set(false);
    this.detail.set('Resolving the model file…');
    this.status.set('loading');

    const abort = new AbortController();
    this.loadAbort = abort;

    try {
      const token = this.accessToken;
      const modelInput = token ? { url: model, accessToken: token } : model;
      const [resolved] = await Promise.all([
        resolveModel(modelInput, { signal: abort.signal }),
        getOrLoadGlobalLiteRtLm(WASM_PATH),
      ]);
      const source = sourceOf(resolved.model);
      const blob = await this.cachedBlob(source, abort.signal);
      this.detail.set('Starting Gemma on the GPU. The first start can take a minute.');
      const engine = await Engine.create({
        model: blob,
        benchmarkEnabled: true,
        mainExecutorSettings: { maxNumTokens: 8192 },
      });
      this.engine = engine;
      this.conversation = await engine.createConversation({
        preface: {
          messages: [
            {
              role: 'system',
              content: 'You are a concise coding assistant.',
            },
          ],
        },
        sessionConfig: {
          maxOutputTokens: 512,
          samplerParams: {
            type: SamplerType.TOP_P,
            temperature: 0.7,
            p: 0.9,
            k: 40,
          },
        },
      });
      this.detail.set('');
      this.status.set('ready');
    } catch (error) {
      await this.release();
      this.status.set('idle');
      if (abort.signal.aborted) return;
      this.detail.set('');
      this.error.set(explainModelError(error));
    } finally {
      this.loadAbort = null;
    }
  }

  async ask(prompt: string): Promise<void> {
    const text = prompt.trim();
    const live = this.conversation;
    if (!text || !live || this.status() !== 'ready' || this.generating()) return;

    this.generating.set(true);
    this.stopRequested = false;
    this.error.set(null);
    this.answer.set('');
    this.tokensPerSecond.set(null);

    let spare: Conversation | undefined;
    try {
      spare = await live.clone();
      this.messages.update((turns) => [
        ...turns,
        { role: 'user', text },
        { role: 'assistant', text: '' },
      ]);

      const stream = live.sendMessageStreaming(text);
      for await (const chunk of stream) {
        const piece = textOf(chunk.content);
        if (piece) this.append(piece);
        if (this.stopRequested) break;
      }

      if (this.stopRequested) {
        await this.keepSpare(live, spare);
        this.error.set('Stopped. You can ask again.');
        return;
      }

      try {
        const info = await live.getBenchmarkInfo();
        const rate = info.lastDecodeTokensPerSecond;
        this.tokensPerSecond.set(Number.isFinite(rate) ? rate : null);
      } catch {
        this.tokensPerSecond.set(null);
      }
      await spare.delete();
    } catch (error) {
      if (spare) await this.keepSpare(live, spare);
      this.error.set(
        this.stopRequested
          ? 'Stopped. You can ask again.'
          : explainModelError(error),
      );
    } finally {
      this.generating.set(false);
      this.stopRequested = false;
    }
  }

  stop(): void {
    this.stopRequested = true;
  }

  private append(piece: string): void {
    this.answer.update((current) => current + piece);
    const answer = this.answer();
    this.messages.update((turns) => {
      const next = turns.slice();
      const last = next[next.length - 1];
      if (last?.role === 'assistant') {
        next[next.length - 1] = { role: 'assistant', text: answer };
      }
      return next;
    });
  }

  private async keepSpare(
    live: Conversation,
    spare: Conversation,
  ): Promise<void> {
    await live.delete().catch(() => undefined);
    this.conversation = spare;
  }

  private async cachedBlob(
    source: ModelSource,
    signal: AbortSignal,
  ): Promise<Blob> {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(source.url);
    if (cached) {
      this.detail.set('Reading the cached model…');
      this.fromCache.set(true);
      this.progress.set({ loadedBytes: 0, fromCache: true });
      const blob = await cached.blob();
      this.progress.set({
        loadedBytes: blob.size,
        totalBytes: blob.size,
        fromCache: true,
      });
      this.offlineReady.set(true);
      return blob;
    }

    this.detail.set('Downloading Gemma 4 E2B…');
    const headers = new Headers();
    if (source.accessToken) {
      headers.set('Authorization', `Bearer ${source.accessToken}`);
    }
    const response = await fetch(source.url, {
      headers,
      signal,
      cache: 'no-store',
    });
    if (response.status === 401 || response.status === 403) {
      throw new Error(String(response.status));
    }
    if (!response.ok || !response.body) {
      throw new Error(`Download failed (${response.status}).`);
    }

    const headerTotal = Number(response.headers.get('Content-Length'));
    const totalBytes =
      Number.isFinite(headerTotal) && headerTotal > 0
        ? headerTotal
        : source.size;
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;
    let lastReport = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.byteLength;
      const now = performance.now();
      if (now - lastReport > 200 || (totalBytes !== undefined && loaded >= totalBytes)) {
        lastReport = now;
        this.progress.set({ loadedBytes: loaded, totalBytes, fromCache: false });
      }
    }

    const blob = new Blob(chunks as BlobPart[]);
    this.progress.set({
      loadedBytes: blob.size,
      totalBytes: blob.size,
      fromCache: false,
    });
    try {
      await cache.put(
        source.url,
        new Response(blob, {
          headers: { 'Content-Type': 'application/octet-stream' },
        }),
      );
      this.offlineReady.set(true);
    } catch {
      this.offlineReady.set(false);
    }
    return blob;
  }

  private async release(): Promise<void> {
    const conversation = this.conversation;
    const engine = this.engine;
    this.conversation = undefined;
    this.engine = undefined;
    await conversation?.delete().catch(() => undefined);
    await engine?.delete().catch(() => undefined);
  }
}

function hasWebGpu(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator && !!navigator.gpu;
}

function sourceOf(model: ResolvedModel): ModelSource {
  if (typeof model === 'string') return { url: model };
  if (model instanceof Blob || model instanceof ReadableStream) {
    throw new Error('The model resolver did not return a download URL.');
  }
  return model;
}
