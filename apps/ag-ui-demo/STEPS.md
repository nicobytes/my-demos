## Generative UI using Hashbrown + Angular

### 1. Install Hashbrown packages

This repo already pins Hashbrown 0.10.0 at the workspace root. `store-website` talks to OpenAI in development. `api-hashbrow` also serves Gemini.

```bash
HASHBROWN_TELEMETRY_DISABLED=1 pnpm add @hashbrownai/core@0.10.0 @hashbrownai/angular@0.10.0 @hashbrownai/google@0.10.0 @hashbrownai/openai@0.10.0 openai @google/genai @ag-ui/core @ag-ui/encoder
```

`HASHBROWN_TELEMETRY_DISABLED=1` only affects the install command. The browser collector is a separate switch: `telemetry: false` on `provideHashbrown`.

### 2. Server config

The route receives an AG-UI `RunAgentInput` and writes AG-UI events as SSE. The model and the API key stay on the server. This repo does that in `apps/api-hashbrow`:

- `POST /api/chat/openai` — `HashbrownOpenAI.stream.text`. Default model `gpt-6-luna` (`OPENAI_MODEL`).
- `POST /api/chat/google` — `HashbrownGoogle.stream.text`. Default model `gemini-helium` (`GOOGLE_MODEL`).

There is no `POST /api/chat`. `store-website` development calls `http://localhost:3333/api/chat/openai`. The [OpenAI platform guide](https://hashbrown.dev/docs/angular/platform/openai) shows the same adapter on a sample route named `/run` and a sample model `gpt-5-nano`. OpenAI retired `gpt-5-nano` on 2026-12-11; `gpt-6-luna` is the model this server uses.

```ts
import type { RunAgentInput } from '@ag-ui/core';
import { EventEncoder } from '@ag-ui/encoder';
import { HashbrownOpenAI } from '@hashbrownai/openai';

app.use(express.json({ limit: '1mb' }));

app.post('/api/chat/openai', async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'Missing OPENAI_API_KEY' });
    return;
  }

  const abortController = new AbortController();
  req.once('aborted', () => abortController.abort());
  res.once('close', () => abortController.abort());

  const stream = HashbrownOpenAI.stream.text({
    apiKey,
    model: process.env.OPENAI_MODEL ?? 'gpt-6-luna',
    input: req.body as RunAgentInput,
    signal: abortController.signal,
  });
  const encoder = new EventEncoder();

  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Content-Type', encoder.getContentType());
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  for await (const event of stream) {
    res.write(encoder.encodeSSE(event));
  }

  if (!res.writableEnded) {
    res.end();
  }
});
```

Start it with `pnpm nx serve api-hashbrow`. It listens on port 3333. Nx loads `apps/api-hashbrow/.env.local`.

### 3. Config your environment variables

Copy `apps/api-hashbrow/.env.example` to `apps/api-hashbrow/.env.local`.

```
OPENAI_API_KEY=your-openai-api-key
# OPENAI_MODEL=gpt-6-luna

GOOGLE_API_KEY=your-google-api-key
# GOOGLE_MODEL=gemini-helium
```

### 4. Client config

```ts
import { provideHashbrown } from '@hashbrownai/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHashbrown({
      baseUrl: 'http://localhost:3333/api/chat/openai',
      telemetry: false,
    }),
  ],
};
```

`telemetry: false` stops the development POST to `https://hashbrown.dev/_growth/collect/v1/runtime`. `store-website` sets this in `apps/store-website/src/app/app.config.ts`. The development URL lives in `environment.development.ts` as `chatApiUrl`.

### 5. Use chatResource:

```ts
import { chatResource } from '@hashbrownai/angular';

@Component({
  template: `
    // 1. Render the content of each message
    @for (message of chat.value(); track $index) {
      <p>{{ message.content }}</p>
    }
  `,
})
export class App {
  chat = chatResource({
    system: 'You are a helpful assistant that can answer questions and help with tasks.',
  });
}
```

### 6. Send messages:

```ts
import { chatResource } from '@hashbrownai/angular';

@Component({
  template: `
    <div>
      <textarea
        class="textarea textarea-bordered w-full"
        rows="3"
        placeholder="Type a message… (Shift+Enter for new line)"
        [value]="userMessage()"
        (input)="userMessage.set($any($event.target).value)"
      ></textarea>
      <button
        class="mt-2 btn btn-primary btn-block"
        type="button" (click)="sendMessage()">Send</button>
    </div>
    <div>
      @for (message of chat.value(); track $index) {
        <p>{{ message.content }}</p>
      }
    </div>
  `,
})
export class App {
  userMessage = signal<string>('');

  sendMessage() {
    if (this.userMessage().trim()) {
      this.chat.sendMessage({ role: 'user', content: this.userMessage() });
      this.userMessage.set('');
    }
  }
}
```

### 7. Identify the role of the message:

```html
@for (message of chat.value(); track $index) {
@switch (message.role) {
  @case ('user') {
    <div class="chat chat-end">
      <div class="chat-header">
        User
      </div>
      <div class="chat-bubble chat-bubble-primary whitespace-pre-line">
        <p>{{ message.content }}</p>
      </div>
    </div>
  }
  @case ('assistant') {
    <div class="chat chat-start">
      <div class="chat-header">
        Assistant
      </div>
      <div class="chat-bubble chat-bubble-neutral whitespace-pre-line">
        <p>{{ message.content }}</p>
      </div>
    </div>
  }
}
}
```

### 8. Generative UI:

```ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { uiChatResource } from '@hashbrownai/angular';
import { AiMarkdownComponent } from './components/markdowm.component';

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat {

  userMessage = signal<string>('');
  chat = uiChatResource({
    system: 'You are a helpful assistant that can answer questions and help with tasks.',
    components: [AiMarkdownComponent],
  });

  sendMessage() {
    if (this.userMessage().trim()) {
      this.chat.sendMessage({ role: 'user', content: this.userMessage() });
      this.userMessage.set('');
    }
  }
}
```

```html
<hb-render-message [message]="message" />
```

### 9. Tools:

```ts
import { inject } from '@angular/core';
import { createTool } from '@hashbrownai/angular';
import { ProductService, Product } from '../../services/product.service';
import { lastValueFrom } from 'rxjs';

export const getProductsTool = createTool({
  name: 'getProducts',
  description: 'Get all products from the store catalog',
  handler: async (): Promise<Product[]> => {
    const productService = inject(ProductService);
    return await lastValueFrom(productService.getAll());
  },
});
```

```ts
chat = uiChatResource({
  system: 'You are a helpful assistant that can answer questions and help with tasks.',
  tools: [getProductsTool], // Add your tools here
  components: [AiMarkdownComponent], // Add your components here
});
```

### 10. UI:

```ts
chat = uiChatResource({
  system: 'You are a helpful assistant that can answer questions and help with tasks.',
  tools: [getProductsTool], // Add your tools here
  components: [AiMarkdownComponent, AiChatProductListComponent], // Add your components here
});
```

