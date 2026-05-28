import { Routes } from '@angular/router';

// Routes en lazy loading : chaque page est chargée uniquement quand nécessaire
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/teams/teams-list/teams-list.component').then(
        (m) => m.TeamsListComponent
      ),
  },
  {
    path: 'teams/:id',
    loadComponent: () =>
      import('./features/teams/team-detail/team-detail.component').then(
        (m) => m.TeamDetailComponent
      ),
  },
  {
    path: 'wishlist',
    loadComponent: () =>
      import('./features/wishlist/wishlist.component').then(
        (m) => m.WishlistComponent
      ),
  },
  // Toute URL inconnue redirige vers la liste
  {
    path: '**',
    redirectTo: '',
  },
];
