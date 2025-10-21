import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Asset } from '../models/ticket.model';

@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private apiUrl = 'http://localhost:5062/api/assets';

  constructor(private http: HttpClient) {}

  getAssets(): Observable<Asset[]> {
    return this.http.get<Asset[]>(this.apiUrl);
  }

  getAsset(id: string): Observable<Asset> {
    return this.http.get<Asset>(`${this.apiUrl}/${id}`);
  }

updateAsset(id: string, asset: Asset): Observable<Asset> {
  const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  const { tickets, Tickets, ...clean } = asset as any;
  return this.http.put<Asset>(`${this.apiUrl}/${id}`, clean, { headers });
}

createAsset(asset: Asset): Observable<Asset> {
  const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  const { tickets, Tickets, assetID, ...clean } = asset as any;
  return this.http.post<Asset>(this.apiUrl, clean, { headers });
}


  deleteAsset(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}