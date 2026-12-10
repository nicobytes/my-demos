import { Injectable, inject, signal } from '@angular/core';
import { A2uiRendererService } from '@a2ui/angular';
import type { ActionPayload } from '@a2ui/web_core/v1_0';
import { ClientFactory, type Client } from '@a2a-js/sdk/client';
import { Role, type Part } from '@a2a-js/sdk';

import { a2uiMessages, contextIdOf, partsOf, textOf } from './a2a-parts';

const AGENT_CARD = 'http://localhost:10002';
const A2UI_MIME = 'application/a2ui+json';

export interface TranscriptLine {
  role: 'user' | 'agent';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class AgentService {
  private readonly renderer = inject(A2uiRendererService);
  private client?: Client;
  private contextId?: string;

  readonly lines = signal<TranscriptLine[]>([]);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  ask(text: string): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed || this.busy()) return Promise.resolve();
    this.lines.update((lines) => [...lines, { role: 'user', text: trimmed }]);
    return this.send([textPart(trimmed)]);
  }

  sendAction(action: ActionPayload): Promise<void> {
    return this.send([
      {
        content: { $case: 'data', value: { version: '1.0', action } },
        metadata: { mimeType: A2UI_MIME },
        filename: '',
        mediaType: A2UI_MIME,
      },
    ]);
  }

  private async send(parts: Part[]): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      this.client ??= await new ClientFactory().createFromUrl(AGENT_CARD);
      const stream = this.client.sendMessageStream({
        tenant: '',
        configuration: undefined,
        metadata: undefined,
        message: {
          messageId: crypto.randomUUID(),
          contextId: this.contextId ?? '',
          taskId: '',
          role: Role.ROLE_USER,
          parts,
          metadata: {
            a2uiRendererCapabilities:
              this.renderer.processor.getRendererCapabilities({
                versions: ['1.0'],
              }),
          },
          extensions: [],
          referenceTaskIds: [],
        },
      });
      let agentText = '';
      for await (const event of stream) {
        this.contextId = contextIdOf(event) ?? this.contextId;
        const eventParts = partsOf(event);
        const a2ui = a2uiMessages(eventParts);
        if (a2ui.length > 0) {
          await this.renderer.processMessagesAsync(a2ui);
        }
        agentText += textOf(eventParts);
      }
      const spoken = agentText.trim();
      if (spoken) {
        this.lines.update((lines) => [
          ...lines,
          { role: 'agent', text: spoken },
        ]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.error.set(message);
    } finally {
      this.busy.set(false);
    }
  }
}

function textPart(text: string): Part {
  return {
    content: { $case: 'text', value: text },
    metadata: undefined,
    filename: '',
    mediaType: 'text/plain',
  };
}
