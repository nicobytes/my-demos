import type { Part, StreamResponse } from '@a2a-js/sdk';

import { a2uiMessages, contextIdOf, partsOf, textOf } from './a2a-parts';

const flight = { version: '1.0', createSurface: { surfaceId: 'flights' } };

function dataPart(data: unknown, mediaType = 'application/a2ui+json'): Part {
  return {
    content: { $case: 'data', value: data },
    metadata: undefined,
    filename: '',
    mediaType,
  };
}

function textPart(text: string): Part {
  return {
    content: { $case: 'text', value: text },
    metadata: undefined,
    filename: '',
    mediaType: 'text/plain',
  };
}

describe('a2a parts', () => {
  it('reads A2UI data from a status update and ignores other parts', () => {
    const event: StreamResponse = {
      payload: {
        $case: 'statusUpdate',
        value: {
          taskId: 't1',
          contextId: 'ctx-1',
          status: {
            state: 2,
            message: {
              messageId: 'm1',
              contextId: 'ctx-1',
              taskId: 't1',
              role: 2,
              parts: [
                textPart('listo'),
                dataPart(flight),
                dataPart({ nope: true }, 'application/json'),
              ],
              metadata: undefined,
              extensions: [],
              referenceTaskIds: [],
            },
            timestamp: undefined,
          },
          metadata: undefined,
        },
      },
    };

    const parts = partsOf(event);
    expect(a2uiMessages(parts)).toEqual([flight]);
    expect(textOf(parts)).toBe('listo');
    expect(contextIdOf(event)).toBe('ctx-1');
  });

  it('reads parts from an artifact update', () => {
    const event: StreamResponse = {
      payload: {
        $case: 'artifactUpdate',
        value: {
          taskId: 't1',
          contextId: 'ctx-2',
          artifact: {
            artifactId: 'a1',
            name: '',
            description: '',
            parts: [dataPart(flight)],
            metadata: undefined,
            extensions: [],
          },
          append: false,
          lastChunk: true,
          metadata: undefined,
        },
      },
    };

    expect(a2uiMessages(partsOf(event))).toEqual([flight]);
  });
});
