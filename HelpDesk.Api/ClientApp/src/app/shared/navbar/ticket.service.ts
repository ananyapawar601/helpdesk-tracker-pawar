import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Ticket, TicketDto } from './models';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/Tickets`;

  // 🔔 change events
  private _changed$ = new Subject<void>();
  changed$ = this._changed$.asObservable();

  getAll(opts?: { status?: string; assetId?: string; userId?: string }): Observable<Ticket[]> {
    const p = new URLSearchParams();
    if (opts?.status) p.set('status', opts.status);
    if (opts?.assetId) p.set('assetId', opts.assetId);
    if (opts?.userId) p.set('userId', opts.userId);
    const url = p.toString() ? `${this.base}?${p.toString()}` : this.base;
    return this.http.get<Ticket[]>(url);
  }

  get(id: string): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.base}/${id}`);
  }

  create(dto: TicketDto): Observable<Ticket> {
    return this.http.post<Ticket>(this.base, dto).pipe(tap(() => this._changed.next()));
  }

  update(id: string, dto: TicketDto): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.base}/${id}`, dto).pipe(tap(() => this._changed.next()));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(tap(() => this._changed.next()));
  }

  private _changed = this._changed$; // alias for brevity above
}