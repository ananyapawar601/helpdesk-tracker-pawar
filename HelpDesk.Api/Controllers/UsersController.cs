using Microsoft.AspNetCore.Mvc;
using HelpDesk.Api.Services;
using HelpDesk.Api.Models;

namespace HelpDesk.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            var items = await _userService.GetUsersAsync();
            return Ok(items);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<User>> GetUser(Guid id)
        {
            var item = await _userService.GetUserAsync(id);
            if (item == null) return NotFound();
            return Ok(item);
        }

        [HttpPost]
        public async Task<ActionResult<User>> Create([FromBody] UserDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var created = await _userService.CreateUserAsync(dto);
            return CreatedAtAction(nameof(GetUser), new { id = created.UserID }, created);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<User>> Update(Guid id, [FromBody] UserDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var updated = await _userService.UpdateUserAsync(id, dto);
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        // NEW: deactivate instead of delete
        [HttpPost("{id}/deactivate")]
        public async Task<ActionResult<User>> Deactivate(Guid id)
        {
            var u = await _userService.DeactivateAsync(id);
            if (u == null) return NotFound();
            return Ok(u);
        }

        // (Optional) hard delete
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(Guid id)
        {
            var ok = await _userService.DeleteUserAsync(id);
            if (!ok) return NotFound();
            return NoContent();
        }
    }
}
