import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { formatBytes, type DownloadProgress } from './download';
import { MarkdownView } from './markdown';
import { PHI_4_MINI, PhiService } from './phi.service';

@Component({
  selector: 'app-phi-page',
  imports: [MarkdownView, RouterLink],
  templateUrl: './phi.page.html',
  styleUrl: './app.component.css',
})
export class PhiPage {
  protected readonly llm = inject(PhiService);
  protected readonly model = PHI_4_MINI;
  protected readonly formatBytes = formatBytes;
  protected readonly suggestions = [
    'What is the capital of France?',
    'Explain a signal in one sentence.',
    'Write a function that reverses a string.',
  ];
  protected readonly chatOpen = signal(false);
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
    void this.llm.load();
  }

  protected send(event?: Event): void {
    event?.preventDefault();
    const prompt = this.prompt.trim();
    if (!prompt || this.llm.generating() || this.llm.status() !== 'ready') {
      return;
    }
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
