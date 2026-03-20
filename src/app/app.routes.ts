import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./features/chat/chat.component').then(m => m.ChatComponent) 
  },
  { 
    path: 'settings', 
    loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) 
  },
  { path: '**', redirectTo: '' }
];
