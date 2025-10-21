using Microsoft.AspNetCore.Mvc;
using HelpDesk.Api.Models;
using HelpDesk.Api.Services;

namespace HelpDesk.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AssetsController : ControllerBase
    {
        private readonly IAssetService _assetService;

        public AssetsController(IAssetService assetService)
        {
            _assetService = assetService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Asset>>> GetAssets()
        {
            var assets = await _assetService.GetAllAssetsAsync();
            return Ok(assets);
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Asset>> GetAsset(Guid id)
        {
            var asset = await _assetService.GetAssetByIdAsync(id);
            if (asset == null) return NotFound();
            return Ok(asset);
        }

        [HttpPost]
        public async Task<ActionResult<Asset>> CreateAsset([FromBody] Asset asset)
        {
            if (asset == null) return BadRequest("Invalid asset data.");
            var created = await _assetService.CreateAssetAsync(asset);
            return CreatedAtAction(nameof(GetAsset), new { id = created.AssetID }, created);
        }

        [HttpPut("{id:guid}")]
        public async Task<ActionResult<Asset>> UpdateAsset(Guid id, [FromBody] Asset asset)
        {
            var updated = await _assetService.UpdateAssetAsync(id, asset);
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteAsset(Guid id)
        {
            var success = await _assetService.DeleteAssetAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }
    }
}
