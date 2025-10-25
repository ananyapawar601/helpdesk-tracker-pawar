import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Asset, CreateUpdateAssetDto } from './models';

@Injectable({ providedIn: 'root' })
export class AssetService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/Assets`;

  private _changed$ = new Subject<void>();
  changed$ = this._changed$.asObservable();

  getAll(): Observable<Asset[]> {
    return this.http.get<Asset[]>(this.base);
  }

  get(id: string): Observable<Asset> {
    return this.http.get<Asset>(`${this.base}/${id}`);
  }

  create(entity: Partial<Asset>): Observable<Asset> {
    return this.http.post<Asset>(this.base, entity).pipe(tap(() => this._changed.next()));
  }

  update(id: string, entity: Partial<Asset>): Observable<Asset> {
    return this.http.put<Asset>(`${this.base}/${id}`, entity).pipe(tap(() => this._changed.next()));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(tap(() => this._changed.next()));
  }

  private _changed = this._changed$;
}