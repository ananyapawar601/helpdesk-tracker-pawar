import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Asset } from '../models/ticket.model';
import { AssetService } from '../services/asset.service';

@Component({
  selector: 'app-asset-directory',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './asset-directory.component.html',
  styleUrls: ['./asset-directory.component.scss']
})
export class AssetDirectoryComponent implements OnInit {
  assets: Asset[] = [];
  filteredAssets: Asset[] = [];

  searchTerm = '';
  assetTypeFilter = '';

  rightPanelOpen = false;
  isEditMode = false;
  formAsset: Partial<Asset> = { assetName: '', assetType: '', description: '' };

  constructor(private assetService: AssetService) {}

  ngOnInit(): void { this.loadAssets(); }

  loadAssets(): void {
    this.assetService.getAssets().subscribe({
      next: (assets) => {
        this.assets = assets ?? [];
        this.applyFilters();
      },
      error: (error) => console.error('Error loading assets:', error)
    });
  }

  submitAsset(): void {
    if (!this.isAssetValid()) return;
    const payload = this.formAsset as Asset;

    if (this.isEditMode && payload.assetID) {
      this.assetService.updateAsset(payload.assetID, payload).subscribe({
        next: () => { this.loadAssets(); this.closeRightPanel(); },
        error: (e) => this.handleError('update asset', e)
      });
    } else {
      const { assetID, ...withoutId } = payload as any;
      this.assetService.createAsset(withoutId).subscribe({
        next: () => { this.loadAssets(); this.closeRightPanel(); },
        error: (e) => this.handleError('create asset', e)
      });
    }
  }

  deleteAsset(assetId: string): void {
    if (!assetId) return;
    if (confirm('Are you sure you want to delete this asset?')) {
      this.assetService.deleteAsset(assetId).subscribe({
        next: () => this.loadAssets(),
        error: (e) => this.handleError('delete asset', e)
      });
    }
  }

  getAssetTypes(): string[] {
    return Array.from(new Set(this.assets.map(a => a.assetType))).sort();
  }

  onSearchChange(): void { this.applyFilters(); }
  onFilterChange(): void { this.applyFilters(); }
  clearFilters(): void { this.searchTerm = ''; this.assetTypeFilter = ''; this.applyFilters(); }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();
    this.filteredAssets = this.assets.filter(a => {
      const typeOk = !this.assetTypeFilter || a.assetType === this.assetTypeFilter;
      const textOk =
        !term ||
        a.assetName.toLowerCase().includes(term) ||
        a.assetType.toLowerCase().includes(term) ||
        (!!a.description && a.description.toLowerCase().includes(term));
      return typeOk && textOk;
    });
  }

  openCreateAsset(): void {
    this.isEditMode = false;
    this.formAsset = { assetName: '', assetType: '', description: '' };
    this.rightPanelOpen = true;
  }

  openEditAsset(a: Asset): void {
    this.isEditMode = true;
    this.formAsset = { ...a };
    this.rightPanelOpen = true;
  }

  closeRightPanel(): void {
    this.rightPanelOpen = false;
    this.formAsset = { assetName: '', assetType: '', description: '' };
  }

  isAssetValid(): boolean {
    const f = this.formAsset;
    return !!(f?.assetName && f?.assetType);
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
      message = 'Network error: backend service not reachable.';
    }

    alert(`Failed to ${op}.\n\n${message}`);
  }

  trackByAssetId = (_: number, a: Asset) => a.assetID || a.assetName;
}
