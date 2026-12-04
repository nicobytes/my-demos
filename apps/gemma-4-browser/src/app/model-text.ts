export interface TextPiece {
  type: string;
  text?: string;
}

export function textOf(
  content: string | readonly TextPiece[] | undefined,
): string {
  if (!content) return '';
  if (typeof content === 'string') return content;
  let out = '';
  for (const part of content) {
    if (part.type === 'text' && part.text) out += part.text;
  }
  return out;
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

export function explainModelError(error: unknown): string {
  const raw = error instanceof Error ? error.message : '';
  const message = raw.replace(/hf_[A-Za-z0-9]+/g, 'hf_…');
  if (/401|403|unauthorized|gated|access token/i.test(message)) {
    return 'Gemma is a gated model. Accept the license on Hugging Face, then paste a read token. The token stays in this tab and is never written into the repo.';
  }
  if (message) return message;
  return 'The model could not be loaded.';
}
