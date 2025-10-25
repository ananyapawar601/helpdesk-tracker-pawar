import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subject, combineLatest, merge } from 'rxjs';
import { debounceTime, filter, takeUntil } from 'rxjs/operators';

import { TicketService } from './ticket.service';
import { AssetService } from './asset.service';
import { UserService } from './user.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="fixed inset-x-0 top-0 z-50">
      <!-- Brand bar -->
      <div class="bg-[#1E407C] text-white h-10 flex items-center px-6 sm:px-10 shadow">
        <span class="text-lg font-semibold tracking-wide">HelpDeskJPF</span>

        <div class="ml-auto flex items-center gap-3">
          <!-- Theme toggle -->
          <button
            class="text-white/90 hover:text-white text-xs flex items-center gap-2"
            (click)="toggleTheme()"
            aria-label="Toggle dark mode"
          >
            <span class="hidden sm:inline">{{ isDark ? 'Dark' : 'Light' }} mode</span>
            <span *ngIf="isDark">🌙</span>
            <span *ngIf="!isDark">☀️</span>
          </button>
        </div>
      </div>

      <!-- Main nav -->
      <nav class="bg-white dark:bg-slate-900 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center gap-6">
          <a routerLink="/analytics"
             routerLinkActive="text-blue-600 dark:text-blue-400 font-semibold"
             class="hover:text-blue-600 dark:hover:text-blue-400 text-slate-700 dark:text-slate-200">
            Analytics
          </a>

          <a routerLink="/tickets"
             routerLinkActive="text-blue-600 dark:text-blue-400 font-semibold"
             class="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2 text-slate-700 dark:text-slate-200"
             [routerLinkActiveOptions]="{ exact: true }">
            Tickets
            <span class="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-200">
              {{ ticketCount }}
            </span>
          </a>

          <a routerLink="/assets"
             routerLinkActive="text-blue-600 dark:text-blue-400 font-semibold"
             class="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2 text-slate-700 dark:text-slate-200"
             [routerLinkActiveOptions]="{ exact: true }">
            Assets
            <span class="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-200">
              {{ assetCount }}
            </span>
          </a>

          <a routerLink="/users"
             routerLinkActive="text-blue-600 dark:text-blue-400 font-semibold"
             class="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2 text-slate-700 dark:text-slate-200"
             [routerLinkActiveOptions]="{ exact: true }">
            Users
            <span class="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-200">
              {{ userCount }}
            </span>
          </a>
        </div>
      </nav>
    </header>

    <!-- spacer below fixed header (brand 40px + nav 56px) -->
    <div class="h-[96px]"></div>
  `
})
export class NavbarComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  private tickets = inject(TicketService);
  private assets  = inject(AssetService);
  private users   = inject(UserService);
  private router  = inject(Router);

  ticketCount = 0;
  assetCount  = 0;
  userCount   = 0;

  // --- dark mode state ---
  isDark = document.documentElement.classList.contains('dark');

  toggleTheme(): void {
    this.isDark = !this.isDark;
    const root = document.documentElement;
    root.classList.toggle('dark', this.isDark);
    localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
    // Let charts/pages react if needed
    window.dispatchEvent(new CustomEvent('themechange', { detail: { dark: this.isDark } }));
  }

  ngOnInit(): void {
    // initial load
    this.refreshNow();

    // instant refresh on create/edit/delete
    merge(this.tickets.changed$, this.assets.changed$, this.users.changed$)
      .pipe(debounceTime(100), takeUntil(this.destroy$))
      .subscribe(() => this.refreshNow());

    // refresh on route changes
    this.router.events
      .pipe(
        takeUntil(this.destroy$),
        filter(e => e instanceof NavigationEnd),
        debounceTime(50)
      )
      .subscribe(() => this.refreshNow());
  }

  private refreshNow(): void {
    combineLatest([ this.tickets.getAll(), this.assets.getAll(), this.users.getAll() ])
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ([t, a, u]) => {
          this.ticketCount = t?.length ?? 0;
          this.assetCount  = a?.length ?? 0;
          this.userCount   = u?.length ?? 0;
        },
        error: () => { /* keep last good counts */ }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
