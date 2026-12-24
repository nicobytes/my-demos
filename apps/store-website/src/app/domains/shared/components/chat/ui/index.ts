import { createUiKit } from '@hashbrownai/angular';

import { AiMarkdown } from './ai-markdown/ai-markdown';
import { AiChatBagComponent } from './chat-bag/chat-bag.component';
import { AiChatCategoryListComponent } from './chat-category-list/chat-category-list.component';
import { AiChatProductListComponent } from './chat-product-list/chat-product-list.component';

/**
 * Storefront generative UI catalogue for `uiChatResource`.
 * Product, category, and bag cards are included through each parent's
 * `children` list; `createUiKit` flattens those into the kit registry.
 *
 * https://hashbrown.dev/docs/angular/recipes/ui-kits
 */
export const chatUiKit = createUiKit({
  components: [
    AiMarkdown,
    AiChatProductListComponent,
    AiChatCategoryListComponent,
    AiChatBagComponent,
  ],
});
