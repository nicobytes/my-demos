import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/compare/compare-page').then((m) => m.ComparePage),
  },
  {
    path: 'compare/:id',
    loadComponent: () =>
      import('./features/compare/compare-page').then((m) => m.ComparePage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
