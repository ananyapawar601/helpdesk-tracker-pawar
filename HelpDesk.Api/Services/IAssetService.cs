using HelpDesk.Api.Models;

namespace HelpDesk.Api.Services
{
    public interface IAssetService
    {
        Task<IEnumerable<Asset>> GetAssetsAsync();
        Task<Asset?> GetAssetAsync(Guid id);

        // Use DTO for create/update
        Task<Asset> CreateAssetAsync(AssetCreateUpdateDto dto);
        Task<Asset?> UpdateAssetAsync(Guid id, AssetCreateUpdateDto dto);

        Task<bool> DeleteAssetAsync(Guid id);

        // New action
        Task<Asset?> MarkInactiveAsync(Guid id);
    }
}
