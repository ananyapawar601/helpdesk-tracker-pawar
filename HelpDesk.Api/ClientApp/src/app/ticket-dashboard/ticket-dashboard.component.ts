import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { Ticket, Asset } from '../models/ticket.model';
import { TicketService } from '../services/ticket.service';
import { AssetService } from '../services/asset.service';
import { UserService } from '../services/user.service'; 

import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-ticket-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './ticket-dashboard.component.html',
  styleUrls: ['./ticket-dashboard.component.scss']
})
export class TicketDashboardComponent implements OnInit {

  tickets: Ticket[] = [];
  filteredTickets: Ticket[] = [];
  assets: Asset[] = [];
  users: { userID: string; fullName: string; email: string }[] = [];

  filteredAssets: Asset[] = [];

  statusFilter = '';
  assetTypeFilter = '';
  searchTerm = '';
  private search$ = new Subject<string>();

  activeSection: 'tickets' | 'assets' = 'tickets';
  rightPanel: { type: 'none' | 'ticket' | 'asset'; mode: 'create' | 'edit' } = { type: 'none', mode: 'create' };

  formTicket: Partial<Ticket> = { priority: 'Medium', status: 'Open' };
  formAsset: Partial<Asset> = { assetName: '', assetType: '', description: '' };

  expandedTicketId: string | null = null;

  private assetById = new Map<string, Asset>();
  private userById = new Map<string, { userID: string; fullName: string; email: string }>();

  constructor(
    private ticketService: TicketService,
    private assetService: AssetService,
    private userService: UserService 
  ) {}

  ngOnInit() {
    this.loadTickets();
    this.loadAssets();
    this.loadUsers(); 
    this.search$.pipe(debounceTime(250), distinctUntilChanged()).subscribe(() => this.applyFilters());
  }

  loadTickets() {
    this.ticketService.getTickets().subscribe({
      next: (tickets) => {
        this.tickets = (tickets || []).map(t => this.normalizeTicket(t));
        this.applyFilters();
      },
      error: (e) => console.error('Error loading tickets:', e)
    });
  }

  loadAssets() {
    this.assetService.getAssets().subscribe({
      next: (assets) => {
        this.assets = (assets || []).map(a => this.normalizeAsset(a));
        this.rebuildAssetIndex();
        this.applyFilters();

        if (this.rightPanel.type === 'ticket' && this.rightPanel.mode === 'create' && !this.formTicket.assetID) {
          this.formTicket.assetID = this.assets[0]?.assetID || '';
        }
      },
      error: (e) => console.error('Error loading assets:', e)
    });
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = (users ?? []).map(u => this.normalizeUser(u)); // <-- normalize
        this.rebuildUserIndex();
        if (this.rightPanel.type === 'ticket' && this.rightPanel.mode === 'create' && !this.formTicket.userID) {
          this.formTicket.userID = this.users[0]?.userID || '';
        }
      },
      error: (e) => console.error('Error loading users:', e)
    });
  }
  

  showTickets() { this.activeSection = 'tickets'; this.closeRightPanel(); this.applyFilters(); }
  showAssets()  { this.activeSection = 'assets';  this.closeRightPanel(); }

  onFilterChange() { this.applyFilters(); }
  onSearchChange() { this.search$.next(this.searchTerm); }
  clearFilters() { this.statusFilter = ''; this.assetTypeFilter = ''; this.searchTerm = ''; this.applyFilters(); }

  applyFilters() {
    const term = (this.searchTerm || '').toLowerCase().trim();

    const ignoreAssetTypeForTickets = !!this.assetTypeFilter && (this.assets?.length ?? 0) === 0;

    this.filteredTickets = (this.tickets || []).filter(t => {
      const statusVal = (t.status ?? '').toLowerCase();
      const statusOk = !this.statusFilter || statusVal === this.statusFilter.toLowerCase();

      const assetForTicket = this.assetById.get(t.assetID);
      const assetTypeOk =
        ignoreAssetTypeForTickets ||
        !this.assetTypeFilter ||
        (assetForTicket?.assetType === this.assetTypeFilter);

      const assignedUser = this.userById.get(t.userID);

      const ticketIdStr   = (t.ticketID ?? '').toString().toLowerCase();
      const titleStr      = (t.title ?? '').toLowerCase();
      const descStr       = (t.description ?? '').toLowerCase();
      const assetNameStr  = (assetForTicket?.assetName ?? '').toLowerCase();
      const userNameStr   = (assignedUser?.fullName ?? '').toLowerCase();
      const userEmailStr  = (assignedUser?.email ?? '').toLowerCase();

      const textOk = !term
        || ticketIdStr.includes(term)
        || titleStr.includes(term)
        || descStr.includes(term)
        || assetNameStr.includes(term)
        || userNameStr.includes(term)
        || userEmailStr.includes(term);

      return statusOk && assetTypeOk && textOk;
    });

    this.filteredAssets = (this.assets || []).filter(a => {
      const typeOk = !this.assetTypeFilter || a.assetType === this.assetTypeFilter;
      const nameStr = (a.assetName ?? '').toLowerCase();
      const typeStr = (a.assetType ?? '').toLowerCase();
      const descStr = (a.description ?? '').toLowerCase();
      const textOk = !term || nameStr.includes(term) || typeStr.includes(term) || descStr.includes(term);
      return typeOk && textOk;
    });
  }

  toggleRow(t: Ticket) {
    const id = t.ticketID || '';
    this.expandedTicketId = (this.expandedTicketId === id) ? null : id;
  }
  isExpanded(t: Ticket): boolean {
    const id = t.ticketID || '';
    return this.expandedTicketId === id;
  }

  private rebuildAssetIndex() {
    this.assetById = new Map(
      (this.assets || [])
        .filter(a => !!a.assetID)
        .map(a => [a.assetID as string, a] as const)
    );
  }
  private rebuildUserIndex() {
    this.userById = new Map(
      (this.users || [])
        .filter(u => !!u.userID)
        .map(u => [u.userID as string, u] as const)
    );
  }

  getAssetLabel(t: Ticket): string {
    const a = this.assetById.get(t.assetID);
    return a?.assetName || '—';
  }
  getUserLabel(t: Ticket): string {
    const u = this.userById.get(t.userID);
    return u ? `${u.fullName}` : '—';
  }

  getAssetTypes(): string[] {
    return Array.from(new Set(this.assets.map(a => a.assetType))).sort();
  }
  getTotalTickets(): number { return this.tickets.length; }
  getOpenTicketsCount(): number { return this.tickets.filter(t => t.status === 'Open').length; }
  getInProgressTicketsCount(): number { return this.tickets.filter(t => t.status === 'In Progress').length; }
  getHighPriorityTicketsCount(): number { return this.tickets.filter(t => t.priority === 'High').length; }

  closeRightPanel() {
    this.rightPanel = { type: 'none', mode: 'create' };
    this.formTicket = { priority: 'Medium', status: 'Open' };
    this.formAsset = { assetName: '', assetType: '', description: '' };
  }

  openCreateTicket() {
    this.activeSection = 'tickets';
    this.rightPanel = { type: 'ticket', mode: 'create' };

    const firstAssetId = this.assets[0]?.assetID || '';
    const firstUserId  = this.users[0]?.userID || '';

    this.formTicket = {
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Open',
      assetID: firstAssetId,
      userID: firstUserId
    };
  }

  openEditTicket(t: Ticket) {
    this.activeSection = 'tickets';
    this.rightPanel = { type: 'ticket', mode: 'edit' };
    this.formTicket = { ...t };
  }

  isTicketValid(): boolean {
    const f = this.formTicket;
    return !!(f?.title && f?.description && f?.priority && f?.status && f?.assetID && f?.userID);
  }

  submitTicket() {
    if (!this.isTicketValid()) return;

    const dto = {
      title: this.formTicket.title!,
      description: this.formTicket.description ?? '',
      priority: this.formTicket.priority || 'Medium',
      status: this.formTicket.status || 'Open',
      userID: this.formTicket.userID!,
      assetID: this.formTicket.assetID!
    } as any; // backend expects TicketDto

    if (this.rightPanel.mode === 'edit') {
      const id = (this.formTicket as any).ticketID ?? (this.formTicket as any).TicketID;
      if (!id) { alert('Missing ticket ID'); return; }
      this.ticketService.updateTicket(id, dto).subscribe({
        next: () => { this.loadTickets(); this.closeRightPanel(); },
        error: (e) => this.handleError('update ticket', e)
      });
    } else {
      this.ticketService.createTicket(dto).subscribe({
        next: () => { this.loadTickets(); this.closeRightPanel(); },
        error: (e) => this.handleError('create ticket', e)
      });
    }
  }

  canCreateTicket(): boolean {
    return this.assets.length > 0 && this.users.length > 0;
  }

  deleteTicket(ticketId: string | undefined) {
    if (!ticketId) return;
    if (confirm('Delete this ticket?')) {
      this.ticketService.deleteTicket(ticketId).subscribe({
        next: () => this.loadTickets(),
        error: (e) => alert('Error deleting ticket: ' + e.message)
      });
    }
  }

  private getDefaultUserId(): string {
    return this.users[0]?.userID || '';
  }
  private getDefaultAssetId(): string {
    return this.assets[0]?.assetID || '';
  }

  private handleError(what: string, e: any) {
    console.error(`Error during ${what}:`, e);
    if (e?.status === 400) {
      if (e.error?.errors) {
        alert('Validation: ' + JSON.stringify(e.error.errors, null, 2));
      } else {
        alert('Bad Request: ' + (e.error?.title || e.error?.message || 'Check required fields.'));
      }
    } else if (e?.status === 409) {
      alert('Conflict: ' + (e.error || 'Please check your input.'));
    } else if (e?.status === 0) {
      alert('Network error: backend not reachable.');
    } else {
      alert(`Error ${e?.status || ''}: ${e?.message || 'Unknown'}`);
    }
  }

  private normalizeTicket(api: any): Ticket {
    const createdSrc = api.createdDate ?? api.CreatedDate;
    const updatedSrc = api.lastUpdatedDate ?? api.LastUpdatedDate;
    return {
      ticketID: api.ticketID ?? api.TicketID ?? api.id ?? '',
      title: api.title ?? api.Title ?? '',
      description: api.description ?? api.Description ?? '',
      status: api.status ?? api.Status ?? 'Open',
      priority: api.priority ?? api.Priority ?? 'Medium',
      userID: api.userID ?? api.UserID ?? '',
      assetID: api.assetID ?? api.AssetID ?? '',
      createdDate: createdSrc ? new Date(createdSrc) : undefined,
      lastUpdatedDate: updatedSrc ? new Date(updatedSrc) : undefined
    };
  }

  private normalizeAsset(api: any): Asset {
    return {
      assetID: api.assetID ?? api.AssetID ?? api.id ?? '',
      assetName: api.assetName ?? api.AssetName ?? '',
      assetType: api.assetType ?? api.AssetType ?? '',
      description: api.description ?? api.Description ?? ''
    };
  }

private normalizeUser(api: any) {
  return {
    userID: api.userID ?? api.UserID ?? '',
    fullName: api.fullName ?? api.FullName ?? '',
    email: api.email ?? api.Email ?? ''
  };
}
  trackByTicketId = (_: number, t: Ticket) => t.ticketID || t.title;
  trackByAssetId  = (_: number, a: Asset)  => a.assetID  || a.assetName;
}
