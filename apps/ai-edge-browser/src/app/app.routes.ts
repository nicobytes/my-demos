import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home.page').then((m) => m.HomePage),
    title: 'On-device models',
  },
  {
    path: 'gemma',
    loadComponent: () => import('./gemma.page').then((m) => m.GemmaPage),
    title: 'Angular + Gemma 4',
  },
  {
    path: 'phi',
    loadComponent: () => import('./phi.page').then((m) => m.PhiPage),
    title: 'Angular + Phi-4-mini',
  },
];
