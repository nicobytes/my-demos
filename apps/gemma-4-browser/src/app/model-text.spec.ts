import { explainModelError, formatBytes, textOf } from './model-text';

describe('textOf', () => {
  it('returns an empty string when a chunk has no content', () => {
    expect(textOf(undefined)).toBe('');
    expect(textOf('')).toBe('');
    expect(textOf([])).toBe('');
  });

  it('keeps a plain string', () => {
    expect(textOf('Paris')).toBe('Paris');
  });

  it('joins text parts and skips the rest', () => {
    expect(
      textOf([
        { type: 'text', text: 'The capital ' },
        { type: 'image' },
        { type: 'text', text: 'is Paris.' },
      ]),
    ).toBe('The capital is Paris.');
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

describe('explainModelError', () => {
  it('tells the user how to unlock a gated model', () => {
    expect(explainModelError(new Error('401 Unauthorized'))).toContain(
      'gated model',
    );
  });

  it('hides a Hugging Face token that leaked into an error', () => {
    expect(explainModelError(new Error('rejected hf_abcDEF123'))).toBe(
      'rejected hf_…',
    );
  });
});
