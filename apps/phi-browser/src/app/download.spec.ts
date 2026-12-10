import type { ProgressInfo } from '@huggingface/transformers';

import {
  emptyDownload,
  explainModelError,
  formatBytes,
  reduceDownload,
  tokensPerSecond,
} from './download';

describe('reduceDownload', () => {
  it('marks a finished total as cache when no partial bytes arrived', () => {
    const next = reduceDownload(emptyDownload(), {
      status: 'progress_total',
      name: 'phi',
      progress: 100,
      loaded: 100,
      total: 100,
      files: {},
    });

    expect(next.progress).toEqual({
      loadedBytes: 100,
      totalBytes: 100,
      fromCache: true,
    });
    expect(next.detail).toContain('GPU');
  });

  it('keeps a real download out of the cache flag', () => {
    const partial = reduceDownload(emptyDownload(), {
      status: 'progress',
      name: 'phi',
      file: 'model_q4f16.onnx_data',
      progress: 10,
      loaded: 10,
      total: 100,
    } satisfies ProgressInfo);
    const next = reduceDownload(partial, {
      status: 'progress_total',
      name: 'phi',
      progress: 10,
      loaded: 10,
      total: 100,
      files: {},
    });

    expect(next.progress?.fromCache).toBe(false);
    expect(next.detail).toBe('Downloading Phi-4-mini…');
  });
});

describe('formatBytes', () => {
  it('formats bytes, kilobytes and megabytes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.50 KB');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.00 MB');
    expect(formatBytes(12 * 1024)).toBe('12.0 KB');
  });

  it('treats an invalid size as zero', () => {
    expect(formatBytes(Number.NaN)).toBe('0 B');
    expect(formatBytes(-1)).toBe('0 B');
  });
});

describe('tokensPerSecond', () => {
  it('divides decoded tokens by the elapsed seconds', () => {
    expect(tokensPerSecond(20, 2000)).toBe(10);
  });

  it('returns null when nothing was generated', () => {
    expect(tokensPerSecond(0, 2000)).toBeNull();
    expect(tokensPerSecond(4, 0)).toBeNull();
  });
});

describe('explainModelError', () => {
  it('explains a missing WebGPU backend', () => {
    expect(explainModelError(new Error('no available backend'))).toContain(
      'WebGPU',
    );
  });

  it('hides a Hugging Face token that leaked into an error', () => {
    expect(explainModelError(new Error('rejected hf_abcDEF123'))).toBe(
      'rejected hf_…',
    );
  });
});
