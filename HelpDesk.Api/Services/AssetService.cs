using Microsoft.EntityFrameworkCore;
using HelpDesk.Api.Data;
using HelpDesk.Api.Models;

namespace HelpDesk.Api.Services
{
    public class AssetService : IAssetService
    {
        private readonly AppDbContext _context;

        public AssetService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Asset>> GetAllAssetsAsync()
        {
            return await _context.Assets
                .Include(a => a.Tickets)
                .OrderBy(a => a.AssetName)
                .ToListAsync();
        }

        public async Task<Asset?> GetAssetByIdAsync(Guid id)
        {
            return await _context.Assets
                .Include(a => a.Tickets)
                .FirstOrDefaultAsync(a => a.AssetID == id);
        }

        public async Task<Asset> CreateAssetAsync(Asset asset)
        {
            if (asset.AssetID == Guid.Empty)
                asset.AssetID = Guid.NewGuid();

            _context.Assets.Add(asset);
            await _context.SaveChangesAsync();
            return asset;
        }

        public async Task<Asset?> UpdateAssetAsync(Guid id, Asset updated)
        {
            var existing = await _context.Assets.FirstOrDefaultAsync(a => a.AssetID == id);
            if (existing == null) return null;

            existing.AssetName = updated.AssetName ?? existing.AssetName;
            existing.AssetType = updated.AssetType ?? existing.AssetType;
            existing.Description = updated.Description ?? existing.Description;

            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> DeleteAssetAsync(Guid id)
        {
            var existing = await _context.Assets.FirstOrDefaultAsync(a => a.AssetID == id);
            if (existing == null) return false;

            _context.Assets.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
