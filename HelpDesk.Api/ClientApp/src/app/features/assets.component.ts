import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AssetService } from '../shared/navbar/asset.service';
import { Asset } from '../shared/navbar/models';

@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assets.component.html'
})
export class AssetsComponent implements OnInit {
  private svc = inject(AssetService);

  assets: Asset[] = [];
  loading = false;
  error = '';

  // search + filter
  searchTerm = '';
  typeFilter = '';

  // dynamic types coming from API data
  types: string[] = [];

  // Modal state
  showModal = false;
  isEdit = false;
  working = false;

  // Form model
  form: Partial<Asset> = {
    assetName: '',
    assetType: 'Hardware',
    description: ''
  };

  editId: string | null = null;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.svc.getAll().subscribe({
      next: data => {
        this.assets = data ?? [];
        this.loading = false;

        // Build a case-insensitive, de-duplicated, sorted list of types from the dataset
        const seen = new Map<string, string>(); // key = lowercase trimmed, value = original display
        for (const a of this.assets) {
          const raw = (a.assetType ?? '').toString();
          const key = raw.trim().toLowerCase();
          if (!key) continue;
          if (!seen.has(key)) seen.set(key, raw.trim());
        }
        this.types = Array.from(seen.values()).sort((a, b) => a.localeCompare(b));

        // If current selection is not present in new list, clear it
        if (this.typeFilter && !seen.has(this.typeFilter.trim().toLowerCase())) {
          this.typeFilter = '';
        }
      },
      error: err => { this.error = err?.message ?? 'Failed to load assets'; this.loading = false; }
    });
  }

  onSearchChange(): void {}
  onTypeChange(): void {}

  get filtered(): Asset[] {
    const s = this.searchTerm.trim().toLowerCase();
    const t = this.typeFilter.trim().toLowerCase();

    return this.assets.filter(a => {
      const name = (a.assetName ?? '').toLowerCase();
      const type = (a.assetType ?? '').toLowerCase();
      const desc = (a.description ?? '').toLowerCase();

      const matchType = !t || type === t; // exact match after normalizing
      const matchSearch = !s || name.includes(s) || type.includes(s) || desc.includes(s);

      return matchType && matchSearch;
    });
  }

  get filteredSorted(): Asset[] {
    const base: Asset[] = (this as any).filtered ? (this as any).filtered.slice() : this.assets.slice();
    return base.sort((a: Asset, b: Asset) => {
      const ai = a.isActive === false;
      const bi = b.isActive === false;
      if (ai !== bi) return ai ? 1 : -1;         // inactive go last
      return (a.assetName || '').localeCompare(b.assetName || '');
    });
  }

  // Modal handlers
  openCreateAsset(): void {
    this.isEdit = false;
       this.editId = null;
    this.form = { assetName: '', assetType: this.types[0] ?? 'Hardware', description: '' };
    this.showModal = true;
  }

  openEdit(a: Asset): void {
    this.isEdit = true;
    this.editId = a.assetID;
    this.form = {
      assetName: a.assetName,
      assetType: a.assetType,
      description: a.description ?? ''
    };
    this.showModal = true;
  }

  closeModal(): void {
    if (this.working) return;
    this.showModal = false;
  }

  save(formRef: NgForm): void {
    if (this.working || formRef.invalid) return;
    this.working = true;

    const payload: Partial<Asset> = {
      assetName: (this.form.assetName ?? '').trim(),
      assetType: (this.form.assetType ?? '').trim(),
      description: (this.form.description ?? '').trim()
    };

    const obs = this.isEdit && this.editId
      ? this.svc.update(this.editId, payload)
      : this.svc.create(payload);

    obs.subscribe({
      next: () => { this.working = false; this.showModal = false; this.load(); },
      error: err => { this.working = false; alert(err?.message ?? 'Save failed'); }
    });
  }

  markInactive(id: string): void {
    const asset = this.assets.find(a => a.assetID === id);
    if (!asset) return;

    if (!confirm(`Mark asset "${asset.assetName}" as inactive?`)) return;

    const payload = { ...asset, isActive: false };

    this.svc.update(id, payload).subscribe({
      next: () => {
        alert('Asset marked as inactive.');
        this.load();
      },
      error: err => alert(err?.message ?? 'Failed to mark inactive')
    });
  }

  delete(id: string): void {
    if (!confirm('Delete this asset?')) return;
    this.svc.delete(id).subscribe({
      next: () => this.load(),
      error: err => alert(err?.message ?? 'Delete failed')
    });
  }
}
