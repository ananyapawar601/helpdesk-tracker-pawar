import { Component, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { TicketService } from '../shared/navbar/ticket.service';
import { AssetService } from '../shared/navbar/asset.service';
import { Ticket, Asset } from '../shared/navbar/models';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './analytics.component.html'
})
export class AnalyticsComponent implements OnInit, OnDestroy {
  private ticketSvc = inject(TicketService);
  private assetSvc = inject(AssetService);

  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  loading = false;
  error = '';

  // --- Pies: Tickets by Status ---
  ticketLabels: string[] = ['Open', 'In Progress', 'Resolved', 'Closed'];
  ticketData: number[] = [0, 0, 0, 0];

  // --- Pies: Tickets by Priority (active only) ---
  priorityLabels: string[] = ['Low', 'Medium', 'High'];
  priorityData: number[] = [0, 0, 0];

  // --- Pies: Assets by Type ---
  assetLabels: string[] = [];
  assetData: number[] = [];

  // --- Line: Tickets over time (last 30 days) ---
  lineLabels: string[] = []; // yyyy-mm-dd
  lineData: ChartData<'line'> = {
    labels: [],
    datasets: [
      { label: 'Created', data: [], tension: 0.25, fill: false },
      { label: 'Updated', data: [], tension: 0.25, fill: false }
    ]
  };

  pieOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } }
  };
  lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
    scales: {
      x: { ticks: { maxRotation: 0, autoSkip: true } },
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1, // integers only
          // callback: (v) => `${v}`  // optional custom formatter
        }
      }
    }
  };

  private refreshTimer: any;

  ngOnInit(): void {
    this.load();
    this.refreshTimer = setInterval(() => this.load(), 15000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) clearInterval(this.refreshTimer);
  }

  private load(): void {
    this.loading = true;
    this.error = '';
    Promise.all([
      new Promise<Ticket[]>((res, rej) => this.ticketSvc.getAll().subscribe({ next: res, error: rej })),
      new Promise<Asset[]>((res, rej) => this.assetSvc.getAll().subscribe({ next: res, error: rej }))
    ])
      .then(([tickets, assets]) => {
        this.computeTicketsByStatus(tickets || []);
        this.computeTicketsByPriority(tickets || []); // active only
        this.computeAssetsByType(assets || []);
        this.computeTicketTimeline(tickets || []);    // line chart
        this.loading = false;
        queueMicrotask(() => this.chart?.update());
      })
      .catch(err => { this.error = err?.message ?? 'Failed to load analytics'; this.loading = false; });
  }

  // ---------- Pies ----------
  private computeTicketsByStatus(tickets: Ticket[]): void {
    const counts = { Open: 0, 'In Progress': 0, Resolved: 0, Closed: 0 } as Record<string, number>;
    for (const t of tickets) {
      const s = (t.status || '').trim();
      if (s in counts) counts[s] += 1;
    }
    this.ticketData = this.ticketLabels.map(l => counts[l] || 0);
  }

  private computeTicketsByPriority(tickets: Ticket[]): void {
    const active = tickets.filter(t => (t.status || '').toLowerCase() !== 'closed');
    const counts = { Low: 0, Medium: 0, High: 0 } as Record<string, number>;
    for (const t of active) {
      const p = (t.priority || '').trim().toLowerCase();
      if (p === 'low') counts['Low']++;
      else if (p === 'medium') counts['Medium']++;
      else if (p === 'high') counts['High']++;
    }
    this.priorityData = this.priorityLabels.map(l => counts[l] || 0);
  }

  private computeAssetsByType(assets: Asset[]): void {
    const map = new Map<string, number>();
    for (const a of assets) {
      const key = (a.assetType || 'Unknown').trim();
      map.set(key, (map.get(key) || 0) + 1);
    }
    this.assetLabels = Array.from(map.keys()).sort((a, b) => a.localeCompare(b));
    this.assetData = this.assetLabels.map(l => map.get(l) || 0);
  }

  // ---------- Line chart ----------
  private computeTicketTimeline(tickets: Ticket[]): void {
    // Build last 30 day labels (UTC date-only keys, yyyy-mm-dd)
    const labels: string[] = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      d.setUTCDate(d.getUTCDate() - i);
      labels.push(d.toISOString().slice(0, 10));
    }

    const createdCounts = new Array(labels.length).fill(0);
    const updatedCounts = new Array(labels.length).fill(0);

    const toKey = (val?: string | Date | null): string | null => {
      if (!val) return null;
      const d = typeof val === 'string' ? new Date(val) : val;
      if (isNaN(d.getTime())) return null;
      // normalize to UTC date-only so server/client tz doesn’t shift buckets
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
        .toISOString()
        .slice(0, 10);
    };

    for (const t of tickets) {
      const cKey = toKey((t as any).createdDate);
      const uKey = toKey((t as any).lastUpdatedDate);
      if (cKey) {
        const idx = labels.indexOf(cKey);
        if (idx >= 0) createdCounts[idx] += 1;
      }
      if (uKey) {
        const idx = labels.indexOf(uKey);
        if (idx >= 0) updatedCounts[idx] += 1;
      }
    }

    this.lineLabels = labels;
    this.lineData = {
      labels,
      datasets: [
        { label: 'Created', data: createdCounts, tension: 0.25, fill: false },
        { label: 'Updated', data: updatedCounts, tension: 0.25, fill: false }
      ]
    };
  }

  // flags for empty states (pies)
  get hasTicketStatusData(): boolean { return (this.ticketData ?? []).some(n => n > 0); }
  get hasPriorityData(): boolean { return (this.priorityData ?? []).some(n => n > 0); }
  get hasAssetData(): boolean { return (this.assetData ?? []).some(n => n > 0); }
}
