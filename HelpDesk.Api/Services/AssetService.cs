using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Services
{
    public class AssetService : IAssetService
    {
        private readonly AppDbContext _context;
        public AssetService(AppDbContext context) => _context = context;

        public async Task<IEnumerable<Asset>> GetAssetsAsync() =>
            await _context.Assets.AsNoTracking().ToListAsync();

        public async Task<Asset?> GetAssetAsync(Guid id) =>
            await _context.Assets.AsNoTracking().FirstOrDefaultAsync(a => a.AssetID == id);

        public async Task<Asset> CreateAssetAsync(AssetCreateUpdateDto dto)
        {
            var a = new Asset
            {
                AssetID = Guid.NewGuid(),
                AssetType = dto.AssetType,
                AssetName = dto.AssetName,
                Description = dto.Description,
                IsActive = dto.IsActive ?? true
            };
            _context.Assets.Add(a);
            await _context.SaveChangesAsync();
            return a;
        }

        public async Task<Asset?> UpdateAssetAsync(Guid id, AssetCreateUpdateDto dto)
        {
            var a = await _context.Assets.FirstOrDefaultAsync(x => x.AssetID == id);
            if (a == null) return null;

            a.AssetType = dto.AssetType;
            a.AssetName = dto.AssetName;
            a.Description = dto.Description;
            if (dto.IsActive.HasValue) a.IsActive = dto.IsActive.Value;

            await _context.SaveChangesAsync();
            return a;
        }

        public async Task<bool> DeleteAssetAsync(Guid id)
        {
            var a = await _context.Assets.FindAsync(id);
            if (a == null) return false;
            _context.Assets.Remove(a);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<Asset?> MarkInactiveAsync(Guid id)
        {
            var a = await _context.Assets.FirstOrDefaultAsync(x => x.AssetID == id);
            if (a == null) return null;
            if (!a.IsActive) return a;

            a.IsActive = false;
            await _context.SaveChangesAsync();
            return a;
        }
    }
}
