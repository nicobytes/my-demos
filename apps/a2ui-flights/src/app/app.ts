import { Component, inject, signal } from '@angular/core';

import { AgentService } from './agent.service';
import { AgentSurfacesComponent } from './agent-surfaces.component';

export const DEMO_PROMPT = 'De Berlín a San Francisco, dos boletos de vuelta';

@Component({
  selector: 'app-root',
  imports: [AgentSurfacesComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly agent = inject(AgentService);
  protected readonly lines = this.agent.lines;
  protected readonly busy = this.agent.busy;
  protected readonly error = this.agent.error;
  protected readonly demoPrompt = DEMO_PROMPT;
  protected readonly draft = signal('');

  protected useDemo(): void {
    this.draft.set(this.demoPrompt);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    this.submit();
  }

  protected submit(event?: Event): void {
    event?.preventDefault();
    const text = this.draft().trim();
    if (!text || this.busy()) return;
    this.draft.set('');
    void this.agent.ask(text);
  }
}
