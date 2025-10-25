import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { TicketService } from '../shared/navbar/ticket.service';
import { AssetService } from '../shared/navbar/asset.service';
import { UserService } from '../shared/navbar/user.service';
import { Ticket, Asset, User } from '../shared/navbar/models';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tickets.component.html'
})
export class TicketsComponent implements OnInit {
  private ticketSvc = inject(TicketService);
  private assetSvc = inject(AssetService);
  private userSvc = inject(UserService);
  private router = inject(Router);

  tickets: Ticket[] = [];
  users: User[] = [];
  assets: Asset[] = [];

  loading = false;
  error = '';
  search = '';

  // Filters (server-side)
  statusFilter = '';
  priorityFilter = '';

  // Modal state
  showModal = false;
  isEdit = false;
  working = false;
  formError = '';

  form: {
    userID: string | null;
    assetID: string | null;
    title: string;
    description: string;
    priority: string;
    status: string;
  } = {
    userID: null,
    assetID: null,
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Open'
  };

  editId: string | null = null;

  get lookupsLoaded(): boolean {
    return this.users.length > 0 && this.assets.length > 0;
  }

  ngOnInit(): void {
    this.loadLookups().then(() => this.load());
  }

  async loadLookups(): Promise<void> {
    await Promise.all([
      new Promise<void>(res => this.assetSvc.getAll().subscribe({ next: a => { this.assets = a; res(); }, error: () => res() })),
      new Promise<void>(res => this.userSvc.getAll().subscribe({ next: u => { this.users = u; res(); }, error: () => res() })),
    ]);
  }

  load(): void {
    this.loading = true;
    this.error = '';
    const opts: any = {};
    if (this.statusFilter)   opts.status = this.statusFilter;
    if (this.priorityFilter) opts.priority = this.priorityFilter;
    this.ticketSvc.getAll(Object.keys(opts).length ? opts : undefined).subscribe({
      next: t => { this.tickets = t; this.loading = false; },
      error: err => { this.error = err?.message ?? 'Failed to load tickets'; this.loading = false; }
    });
  }

  onStatusChange(): void { this.load(); }
  onPriorityChange(): void { this.load(); }

  // Client-side search only
  get filtered(): Ticket[] {
    const s = this.search.trim().toLowerCase();
    if (!s) return this.tickets;
    return this.tickets.filter(t =>
      t.ticketID.toLowerCase().includes(s) ||
      t.title.toLowerCase().includes(s) ||
      (t.asset?.assetName ?? '').toLowerCase().includes(s) ||
      (t.user?.fullName ?? '').toLowerCase().includes(s)
    );
  }

  // Closed tickets at the bottom; newest updated first within each group
  get filteredSorted(): Ticket[] {
    const items = this.filtered.slice();
    return items.sort((a, b) => {
      const aClosed = (a.status || '').toLowerCase() === 'closed';
      const bClosed = (b.status || '').toLowerCase() === 'closed';
      if (aClosed !== bClosed) return aClosed ? 1 : -1; // closed go last
      const aTime = a.lastUpdatedDate ? new Date(a.lastUpdatedDate).getTime() : 0;
      const bTime = b.lastUpdatedDate ? new Date(b.lastUpdatedDate).getTime() : 0;
      return bTime - aTime; // newest first within group
    });
  }

  // Modal handlers
  openCreate(): void {
    this.isEdit = false;
    this.editId = null;
    this.formError = '';
    this.form = {
      userID: this.users[0]?.userID ?? null,
      assetID: this.assets[0]?.assetID ?? null,
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Open'
    };
    this.showModal = true;
  }

  openEdit(t: Ticket): void {
    this.isEdit = true;
    this.editId = t.ticketID;
    this.formError = '';
    this.form = {
      userID: t.userID ?? null,
      assetID: t.assetID ?? null,
      title: t.title ?? '',
      description: t.description ?? '',
      priority: t.priority ?? 'Medium',
      status: t.status ?? 'Open'
    };
    this.showModal = true;
  }

  // Details modal state
  showDetails = false;
  selectedTicket: Ticket | null = null;

  openDetails(t: Ticket): void {
    this.selectedTicket = t;
    this.showDetails = true;
  }
  closeDetails(): void {
    this.showDetails = false;
    this.selectedTicket = null;
  }

  closeModal(): void {
    if (this.working) return;
    this.showModal = false;
  }

  // Quick links to create User/Asset, return after save
  goCreateUser(): void {
    if (this.working) return;
    this.showModal = false;
    this.router.navigate(['/users'], { queryParams: { new: 1, return: 'tickets' } });
  }

  goCreateAsset(): void {
    if (this.working) return;
    this.showModal = false;
    this.router.navigate(['/assets'], { queryParams: { new: 1, return: 'tickets' } });
  }

  private extractErrorMessage(err: any): string {
    if (err?.error) {
      if (typeof err.error === 'string') return err.error;
      if (typeof err.error?.title === 'string') return err.error.title;
      try { return JSON.stringify(err.error); } catch {}
    }
    return err?.message ?? 'Request failed';
  }

  save(f: NgForm): void {
    if (this.working) return;
    this.formError = '';

    if (!this.form.userID || !this.form.assetID || !this.form.title.trim()) {
      this.formError = 'User, Asset, and Title are required.';
      return;
    }

    this.working = true;

    const dto = {
      userID: this.form.userID,
      assetID: this.form.assetID,
      title: this.form.title.trim(),
      description: this.form.description?.trim() || '',
      priority: this.form.priority,
      status: this.form.status
    };

    const obs = this.isEdit && this.editId
      ? this.ticketSvc.update(this.editId, dto)
      : this.ticketSvc.create(dto);

    obs.subscribe({
      next: () => { this.working = false; this.showModal = false; this.load(); },
      error: err => { this.working = false; this.formError = this.extractErrorMessage(err); console.error('Ticket save failed:', err); }
    });
  }

  closeTicket(id: string): void {
    if (!confirm('Mark this ticket as closed?')) return;

    const ticket = this.tickets.find(t => t.ticketID === id);
    if (!ticket) return;

    if (ticket.status === 'Closed') return;

    const dto = { ...ticket, status: 'Closed' };

    this.ticketSvc.update(id, dto).subscribe({
      next: () => {
        alert('Ticket marked as Closed.');
        this.load();
      },
      error: err => alert(this.extractErrorMessage(err))
    });
  }

  delete(id: string): void {
    if (!confirm('Delete this ticket?')) return;
    this.ticketSvc.delete(id).subscribe({
      next: () => this.load(),
      error: err => alert(this.extractErrorMessage(err))
    });
  }

  formatDate(value: any): string {
    if (!value) return '—';
    try {
      const d = typeof value === 'string' ? new Date(value) : value;
      if (isNaN(d?.getTime?.())) return '—';
      return d.toLocaleString(undefined, {
        year: 'numeric', month: 'short', day: '2-digit',
        hour: 'numeric', minute: '2-digit'
      });
    } catch {
      return '—';
    }
  }
}
