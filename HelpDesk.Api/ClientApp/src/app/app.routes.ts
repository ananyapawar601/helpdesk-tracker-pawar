import { Routes } from '@angular/router';
import { AssetsComponent } from './features/assets.component';
import { UsersComponent } from './features/users.component';
import { TicketsComponent } from './features/tickets.component';
import { AnalyticsComponent } from './features/analytics.component'; 

export const routes: Routes = [
  { path: '', redirectTo: 'assets', pathMatch: 'full' },
  { path: 'assets', component: AssetsComponent },
  { path: 'users', component: UsersComponent },
  { path: 'tickets', component: TicketsComponent },
  { path: 'analytics', component: AnalyticsComponent },
  { path: '**', redirectTo: 'assets' }
];
