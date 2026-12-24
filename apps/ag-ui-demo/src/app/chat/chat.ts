import { Component, signal } from '@angular/core';
import { uiChatResource, RenderMessageComponent } from '@hashbrownai/angular';
import { AiMarkdown } from './components/markdowm.component';
import { AiChatProductListComponent } from './components/product-list.component';
import { getProductsTool } from './tools/get-prodcuts.tool';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.html',
  styleUrl: './chat.css',
  imports: [RenderMessageComponent],
})
export class Chat {
  userMessage = signal<string>('');

   chat = uiChatResource({
    system: 'You are a helpful assistant that can answer questions and help with tasks.',
    components: [AiMarkdown, AiChatProductListComponent],
    tools:[getProductsTool]
  });

   sendMessage() {
    if (this.userMessage().trim()) {
      this.chat.sendMessage({ role: 'user', content: this.userMessage() });
      this.userMessage.set('');
    }
  }
}
