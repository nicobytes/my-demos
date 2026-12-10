import type { Message, Part, StreamResponse } from '@a2a-js/sdk';

const A2UI_MIME = 'application/a2ui+json';

export function partsOf(event: StreamResponse): Part[] {
  const payload = event.payload;
  if (!payload) return [];
  switch (payload.$case) {
    case 'message':
      return payload.value.parts;
    case 'statusUpdate':
      return payload.value.status?.message?.parts ?? [];
    case 'artifactUpdate':
      return payload.value.artifact?.parts ?? [];
    case 'task':
      return messageParts(
        payload.value.status?.message,
        payload.value.artifacts,
        payload.value.history,
      );
    default:
      return [];
  }
}

function messageParts(
  status: Message | undefined,
  artifacts: { parts: Part[] }[],
  history: Message[],
): Part[] {
  return [
    ...(status?.parts ?? []),
    ...artifacts.flatMap((artifact) => artifact.parts),
    ...history.flatMap((message) => message.parts),
  ];
}

export function contextIdOf(event: StreamResponse): string | undefined {
  const payload = event.payload;
  if (!payload) return undefined;
  const id = payload.value.contextId;
  return id || undefined;
}

export function a2uiMessages(parts: Part[]): unknown[] {
  return parts.flatMap((part) => {
    if (part.content?.$case !== 'data') return [];
    const mime = part.mediaType || part.metadata?.['mimeType'];
    if (mime !== A2UI_MIME) return [];
    return [part.content.value];
  });
}

export function textOf(parts: Part[]): string {
  return parts
    .flatMap((part) =>
      part.content?.$case === 'text' ? [part.content.value] : [],
    )
    .join('')
    .trim();
}
