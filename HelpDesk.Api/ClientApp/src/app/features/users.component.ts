import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../shared/navbar/user.service';
import { User } from '../shared/navbar/models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html'
})
export class UsersComponent implements OnInit {
  private svc = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  users: User[] = [];
  loading = false;
  error = '';

  searchTerm = '';

  showModal = false;
  isEdit = false;
  working = false;

  form: { fullName: string; email: string } = { fullName: '', email: '' };
  editId: string | null = null;

  // track if we should return after create
  private returnTo: string | null = null;

  ngOnInit(): void {
    this.load();

    const qp = this.route.snapshot.queryParamMap;
    if (qp.get('new') === '1') {
      this.returnTo = qp.get('return');
      // open create after microtask to ensure view ready
      Promise.resolve().then(() => this.openCreate());
    }
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.svc.getAll().subscribe({
      next: u => { this.users = u; this.loading = false; },
      error: err => { this.error = err?.message ?? 'Failed to load users'; this.loading = false; }
    });
  }

  onSearchChange(): void {}

  get filtered(): User[] {
    const s = this.searchTerm.trim().toLowerCase();
    if (!s) return this.users;
    return this.users.filter(u =>
      u.fullName.toLowerCase().includes(s) ||
      u.email.toLowerCase().includes(s) ||
      u.userID.toLowerCase().includes(s)
    );
  }

  get filteredSorted(): User[] {
    const base: User[] = (this as any).filtered ? (this as any).filtered.slice() : this.users.slice();
    return base.sort((a: User, b: User) => {
      const ai = a.isActive === false;
      const bi = b.isActive === false;
      if (ai !== bi) return ai ? 1 : -1;         // inactive go last
      return (a.fullName || '').localeCompare(b.fullName || '');
    });
  }
  

  openCreate(): void {
    this.isEdit = false;
    this.editId = null;
    this.form = { fullName: '', email: '' };
    this.showModal = true;
  }

  openEdit(u: User): void {
    this.isEdit = true;
    this.editId = u.userID;
    this.form = { fullName: u.fullName, email: u.email };
    this.showModal = true;
  }

  closeModal(): void {
    if (this.working) return;
    this.showModal = false;
  }

  save(f: NgForm): void {
    if (this.working || f.invalid) return;
    this.working = true;
    const dto = { fullName: this.form.fullName.trim(), email: this.form.email.trim() };

    const obs = this.isEdit && this.editId
      ? this.svc.update(this.editId, dto)
      : this.svc.create(dto);

    obs.subscribe({
      next: () => {
        this.working = false;
        this.showModal = false;
        this.load();

        // If we came from tickets with ?return=tickets, go back.
        if (!this.isEdit && this.returnTo === 'tickets') {
          this.router.navigate(['/tickets']);
        }
      },
      error: err => { this.working = false; alert(err?.message ?? 'Save failed'); }
    });
  }

  deactivate(id: string): void {
    const user = this.users.find(u => u.userID === id);
    if (!user) return;

    if (!confirm(`Deactivate user "${user.fullName}"?`)) return;

    const payload = { ...user, isActive: false };

    this.svc.update(id, payload).subscribe({
      next: () => {
        alert('User deactivated.');
        this.load();
      },
      error: err => alert(err?.message ?? 'Failed to deactivate user')
    });
  }

  delete(id: string): void {
    if (!confirm('Delete this user? (Must have no tickets)')) return;
    this.svc.delete(id).subscribe({
      next: () => this.load(),
      error: err => alert(err?.message ?? 'Delete failed')
    });
  }
}
