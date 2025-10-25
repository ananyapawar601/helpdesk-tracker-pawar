import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { User, CreateUpdateUserDto } from './models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/Users`;

  private _changed$ = new Subject<void>();
  changed$ = this._changed$.asObservable();

  getAll(query?: string): Observable<User[]> {
    const url = query ? `${this.base}?q=${encodeURIComponent(query)}` : this.base;
    return this.http.get<User[]>(url);
  }

  get(id: string): Observable<User> {
    return this.http.get<User>(`${this.base}/${id}`);
  }

  create(dto: CreateUpdateUserDto): Observable<User> {
    return this.http.post<User>(this.base, dto).pipe(tap(() => this._changed.next()));
  }

  update(id: string, dto: CreateUpdateUserDto): Observable<User> {
    return this.http.put<User>(`${this.base}/${id}`, dto).pipe(tap(() => this._changed.next()));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(tap(() => this._changed.next()));
  }

  private _changed = this._changed$;
}