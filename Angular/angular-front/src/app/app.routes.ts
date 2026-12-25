import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard').then((module) => module.Dashboard) },
  { path: 'customers', loadComponent: () => import('./customers/customers').then((module) => module.Customers) },
  { path: 'accounts', loadComponent: () => import('./accounts/accounts').then((module) => module.default) },
  { path: 'credits', loadComponent: () => import('./credit/credit').then((module) => module.Credit) },
  { path: 'bot', loadComponent: () => import('./bot-ui/bot-ui').then((module) => module.BotUi) },
  { path: '**', redirectTo: 'dashboard' },
];
