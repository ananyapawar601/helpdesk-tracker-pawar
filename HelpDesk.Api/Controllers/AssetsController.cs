using Microsoft.AspNetCore.Mvc;
using HelpDesk.Api.Services;
using HelpDesk.Api.Models;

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

        // GET /api/Assets
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Asset>>> GetAssets()
        {
            var items = await _assetService.GetAssetsAsync();
            return Ok(items);
        }

        // GET /api/Assets/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<Asset>> GetAsset(Guid id)
        {
            var item = await _assetService.GetAssetAsync(id);
            if (item == null) return NotFound();
            return Ok(item);
        }

        // POST /api/Assets
        [HttpPost]
        public async Task<ActionResult<Asset>> Create([FromBody] AssetCreateUpdateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var created = await _assetService.CreateAssetAsync(dto);
            return CreatedAtAction(nameof(GetAsset), new { id = created.AssetID }, created);
        }

        // PUT /api/Assets/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult<Asset>> Update(Guid id, [FromBody] AssetCreateUpdateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var updated = await _assetService.UpdateAssetAsync(id, dto);
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        // POST /api/Assets/{id}/inactive
        [HttpPost("{id}/inactive")]
        public async Task<ActionResult<Asset>> MarkInactive(Guid id)
        {
            var a = await _assetService.MarkInactiveAsync(id);
            if (a == null) return NotFound();
            return Ok(a);
        }

        // (Optional) hard delete still available
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(Guid id)
        {
            var ok = await _assetService.DeleteAssetAsync(id);
            if (!ok) return NotFound();
            return NoContent();
        }
    }
}
