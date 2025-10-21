using HelpDesk.Api.Models;

namespace HelpDesk.Api.Services
{
    public interface IAssetService
    {
        Task<IEnumerable<Asset>> GetAllAssetsAsync();
        Task<Asset?> GetAssetByIdAsync(Guid id);

        Task<Asset> CreateAssetAsync(Asset asset);
        Task<Asset?> UpdateAssetAsync(Guid id, Asset updated);
        Task<bool> DeleteAssetAsync(Guid id);
    }
}
