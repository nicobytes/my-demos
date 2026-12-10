import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import {
  InterruptableStoppingCriteria,
  TextStreamer,
  env,
  pipeline,
  type Message,
  type ProgressInfo,
} from '@huggingface/transformers';

import {
  emptyDownload,
  explainModelError,
  reduceDownload,
  tokensPerSecond,
  type DownloadProgress,
  type DownloadState,
} from './download';

export const PHI_4_MINI = 'onnx-community/Phi-4-mini-instruct-ONNX-GQA';

const SYSTEM_PROMPT = 'You are a concise coding assistant.';

env.allowLocalModels = false;
env.useBrowserCache = true;
const wasm = env.backends.onnx.wasm;
if (wasm) {
  wasm.wasmPaths = '/ort/';
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

type PhiGenerator = Awaited<ReturnType<typeof pipeline<'text-generation'>>>;

@Injectable({ providedIn: 'root' })
export class PhiService {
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

  private generator?: PhiGenerator;
  private download: DownloadState = emptyDownload();
  private readonly stopCriteria = new InterruptableStoppingCriteria();
  private readonly destroyed = inject(DestroyRef);

  constructor() {
    this.webGpu.set(hasWebGpu());
    this.destroyed.onDestroy(() => {
      void this.release();
    });
  }

  async load(): Promise<void> {
    if (this.status() !== 'idle') return;
    if (!hasWebGpu()) {
      this.webGpu.set(false);
      this.error.set(
        'This browser has no WebGPU. Phi-4-mini needs it. Open this page in current Edge or Chrome.',
      );
      return;
    }

    this.error.set(null);
    this.progress.set(null);
    this.fromCache.set(false);
    this.offlineReady.set(false);
    this.download = emptyDownload();
    this.detail.set(this.download.detail);
    this.status.set('loading');

    try {
      const generator = await pipeline('text-generation', PHI_4_MINI, {
        device: 'webgpu',
        dtype: 'q4f16',
        progress_callback: (info: ProgressInfo) => this.onProgress(info),
      });
      this.generator = generator;
      this.detail.set('');
      this.offlineReady.set(true);
      this.status.set('ready');
    } catch (error) {
      await this.release();
      this.status.set('idle');
      this.detail.set('');
      this.error.set(explainModelError(error));
    }
  }

  async ask(prompt: string): Promise<void> {
    const text = prompt.trim();
    const generator = this.generator;
    if (!text || !generator || this.status() !== 'ready' || this.generating()) {
      return;
    }

    this.generating.set(true);
    this.stopCriteria.reset();
    this.error.set(null);
    this.answer.set('');
    this.tokensPerSecond.set(null);

    const history = this.messages();
    this.messages.set([
      ...history,
      { role: 'user', text },
      { role: 'assistant', text: '' },
    ]);

    let tokenCount = 0;
    const started = performance.now();
    const streamer = new TextStreamer(generator.tokenizer, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (token: string) => this.append(token),
      token_callback_function: (ids: bigint[]) => {
        tokenCount += ids.length;
      },
    });

    try {
      await generator(threadOf([...history, { role: 'user', text }]), {
        max_new_tokens: 512,
        temperature: 0.7,
        do_sample: true,
        streamer,
        stopping_criteria: this.stopCriteria,
      });
      this.tokensPerSecond.set(
        tokensPerSecond(tokenCount, performance.now() - started),
      );
      if (this.stopCriteria.interrupted) {
        this.error.set('Stopped. You can ask again.');
      }
    } catch (error) {
      this.error.set(
        this.stopCriteria.interrupted
          ? 'Stopped. You can ask again.'
          : explainModelError(error),
      );
    } finally {
      this.generating.set(false);
    }
  }

  stop(): void {
    this.stopCriteria.interrupt();
  }

  private onProgress(info: ProgressInfo): void {
    this.download = reduceDownload(this.download, info);
    this.detail.set(this.download.detail);
    if (this.download.progress) {
      this.progress.set(this.download.progress);
      this.fromCache.set(this.download.progress.fromCache);
    }
  }

  private append(piece: string): void {
    if (!piece) return;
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

  private async release(): Promise<void> {
    const generator = this.generator;
    this.generator = undefined;
    await generator?.dispose().catch(() => undefined);
  }
}

function threadOf(turns: ChatTurn[]): Message[] {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    ...turns.map((turn) => ({ role: turn.role, content: turn.text })),
  ];
}

function hasWebGpu(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator && !!navigator.gpu;
}
