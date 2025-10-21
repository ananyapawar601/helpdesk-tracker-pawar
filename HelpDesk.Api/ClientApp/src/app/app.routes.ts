import { Routes } from '@angular/router';
import { TicketDashboardComponent } from './ticket-dashboard/ticket-dashboard.component';
import { AssetDirectoryComponent } from './asset-directory/asset-directory.component';
import { UserDirectoryComponent } from './user-directory/user-directory.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tickets' },
  { path: 'tickets', component: TicketDashboardComponent },
  { path: 'assets', component: AssetDirectoryComponent },
  { path: 'users', component: UserDirectoryComponent },
  { path: '**', redirectTo: 'tickets' }
];
