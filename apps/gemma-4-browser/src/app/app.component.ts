import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { GEMMA_4_E2B, LlmService, type DownloadProgress } from './llm.service';
import { MarkdownView } from './markdown';
import { formatBytes } from './model-text';

@Component({
  selector: 'app-root',
  imports: [MarkdownView],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly llm = inject(LlmService);
  protected readonly model = GEMMA_4_E2B;
  protected readonly formatBytes = formatBytes;
  protected readonly suggestions = [
    'What is the capital of France?',
    'Explain a signal in one sentence.',
    'Write a function that reverses a string.',
  ];
  protected readonly chatOpen = signal(false);
  protected token = this.llm.restoreToken();
  protected prompt = '';
  private readonly thread = viewChild<ElementRef<HTMLElement>>('thread');

  constructor() {
    afterRenderEffect({
      earlyRead: () => {
        this.llm.messages();
        const el = this.thread()?.nativeElement;
        if (!el) return null;
        return { el, top: el.scrollHeight };
      },
      write: (snapshot) => {
        const frame = snapshot();
        if (!frame) return;
        frame.el.scrollTop = frame.top;
      },
    });
  }

  protected onToken(value: string): void {
    this.token = value;
    this.llm.rememberToken(value);
  }

  protected usePrompt(value: string): void {
    this.prompt = value;
    this.chatOpen.set(true);
  }

  protected onPromptKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    this.send();
  }

  protected load(): void {
    void this.llm.load(this.model);
  }

  protected send(event?: Event): void {
    event?.preventDefault();
    const prompt = this.prompt.trim();
    if (!prompt || this.llm.generating() || this.llm.status() !== 'ready') return;
    this.prompt = '';
    this.chatOpen.set(true);
    void this.llm.ask(prompt);
  }

  protected percent(progress: DownloadProgress): number {
    if (!progress.totalBytes) return 0;
    return Math.min(
      100,
      Math.round((progress.loadedBytes / progress.totalBytes) * 100),
    );
  }
}
