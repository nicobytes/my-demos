import type { ProgressInfo } from '@huggingface/transformers';

export interface DownloadProgress {
  loadedBytes: number;
  totalBytes?: number;
  fromCache: boolean;
}

export interface DownloadState {
  sawPartial: boolean;
  progress: DownloadProgress | null;
  detail: string;
}

export function emptyDownload(): DownloadState {
  return { sawPartial: false, progress: null, detail: 'Resolving Phi-4-mini…' };
}

export function reduceDownload(
  state: DownloadState,
  info: ProgressInfo,
): DownloadState {
  if (info.status === 'progress' && info.loaded < info.total) {
    return { ...state, sawPartial: true };
  }

  if (info.status === 'progress_total') {
    const complete = info.total > 0 && info.loaded >= info.total;
    return {
      sawPartial: state.sawPartial,
      progress: {
        loadedBytes: info.loaded,
        totalBytes: info.total > 0 ? info.total : undefined,
        fromCache: !state.sawPartial && complete,
      },
      detail: complete
        ? 'Starting Phi on the GPU. The first start can take a minute.'
        : 'Downloading Phi-4-mini…',
    };
  }

  return state;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(digits)} ${units[unit]}`;
}

export function tokensPerSecond(
  tokenCount: number,
  elapsedMs: number,
): number | null {
  if (tokenCount <= 0 || elapsedMs <= 0) return null;
  const rate = tokenCount / (elapsedMs / 1000);
  return Number.isFinite(rate) ? rate : null;
}

export function explainModelError(error: unknown): string {
  const raw = error instanceof Error ? error.message : '';
  const message = raw.replace(/hf_[A-Za-z0-9]+/g, 'hf_…');
  if (/webgpu|no available backend|gpu adapter/i.test(message)) {
    return 'This browser could not start WebGPU. Open the page in current Edge or Chrome on a machine with a GPU.';
  }
  if (message) return message;
  return 'Phi could not be loaded.';
}
