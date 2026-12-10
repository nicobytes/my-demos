import {
  ApplicationConfig,
  Injector,
  inject,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  BasicCatalog,
  provideA2UI,
  provideMarkdownRenderer,
} from '@a2ui/angular';
import { renderMarkdown } from '@a2ui/markdown-it';
import {
  type ActionPayload,
  injectBasicCatalogStyles,
} from '@a2ui/web_core/v1_0';

import { AgentService } from './agent.service';
import { appRoutes } from './app.routes';

injectBasicCatalogStyles();

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(appRoutes),
    provideA2UI(() => {
      const injector = inject(Injector);
      return {
        catalogs: [new BasicCatalog()],
        actionHandler: (action: ActionPayload) =>
          void injector.get(AgentService).sendAction(action),
      };
    }),
    provideMarkdownRenderer(renderMarkdown),
  ],
};
