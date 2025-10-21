import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService, User } from '../services/user.service';

@Component({
  selector: 'app-user-directory',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './user-directory.component.html',
  styleUrls: ['./user-directory.component.scss']
})
export class UserDirectoryComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];

  searchTerm = '';

  rightPanelOpen = false;
  isEditMode = false;
  formUser: Partial<User> = { fullName: '', email: '' };

  constructor(private userService: UserService) {}

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (users) => { this.users = users ?? []; this.applyFilters(); },
      error: (e) => console.error('Error loading users:', e)
    });
  }

  // CRUD
  submitUser(): void {
    if (!this.isUserValid()) return;
    const payload = this.formUser as User;

    if (this.isEditMode && payload.userID) {
      this.userService.updateUser(payload.userID, payload).subscribe({
        next: () => { this.loadUsers(); this.closeRightPanel(); },
        error: (e) => this.handleError('update user', e)
      });
    } else {
      const { userID, ...withoutId } = payload as any;
      this.userService.createUser(withoutId).subscribe({
        next: () => { this.loadUsers(); this.closeRightPanel(); },
        error: (e) => this.handleError('create user', e)
      });
    }
  }

  deleteUser(userId: string | undefined): void {
    if (!userId) return;
    if (confirm('Delete this user?')) {
      this.userService.deleteUser(userId).subscribe({
        next: () => this.loadUsers(),
        error: (e) => this.handleError('delete user', e)
      });
    }
  }

  // Filters
  onSearchChange(): void { this.applyFilters(); }
  clearFilters(): void { this.searchTerm = ''; this.applyFilters(); }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();
    this.filteredUsers = (this.users || []).filter(u => {
      const name = (u.fullName ?? '').toLowerCase();
      const email = (u.email ?? '').toLowerCase();
      const id = (u.userID ?? '').toLowerCase();
      return !term || name.includes(term) || email.includes(term) || id.includes(term);
    });
  }

  // Right panel
  openCreateUser(): void {
    this.isEditMode = false;
    this.formUser = { fullName: '', email: '' };
    this.rightPanelOpen = true;
  }

  openEditUser(u: User): void {
    this.isEditMode = true;
    this.formUser = { ...u };
    this.rightPanelOpen = true;
  }

  closeRightPanel(): void {
    this.rightPanelOpen = false;
    this.formUser = { fullName: '', email: '' };
  }

  isUserValid(): boolean {
    const f = this.formUser;
    return !!(f?.fullName && f?.email);
  }

  private handleError(op: string, e: any): void {
    console.error(`Error during ${op}:`, e);
    let message = `Error ${e?.status || ''}: ${e?.message || 'Unknown error'}`;
    if (e?.status === 400) {
      if (e.error?.errors) {
        message = 'Validation Error:\n' + JSON.stringify(e.error.errors, null, 2);
      } else {
        message = 'Bad Request: ' + (e.error?.title || e.error?.message || 'Check required fields.');
      }
    } else if (e?.status === 0) {
      message = 'Network error: backend not reachable.';
    }
    alert(`Failed to ${op}.\n\n${message}`);
  }

  trackByUserId = (_: number, u: User) => u.userID || u.email || u.fullName;
}
