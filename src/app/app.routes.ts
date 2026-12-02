import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/catalogo/catalogo.component').then((m) => m.CatalogoComponent),
    title: 'Atelier Nail Studio | Catálogo de Diseños'
  },
  {
    path: 'auth',
    loadComponent: () =>
      import('./features/auth/login-registro.component').then((m) => m.LoginRegistroComponent),
    title: 'Iniciar Sesión | Atelier Nail Studio'
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
    title: 'Panel de Administración | Atelier Nail Studio'
  },
  {
    path: '**',
    redirectTo: ''
  }
];