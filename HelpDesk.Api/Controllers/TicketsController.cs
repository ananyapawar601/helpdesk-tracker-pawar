using Microsoft.AspNetCore.Mvc;
using HelpDesk.Api.Services;
using HelpDesk.Api.Models;

namespace HelpDesk.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TicketsController : ControllerBase
    {
        private readonly ITicketService _ticketService;

        public TicketsController(ITicketService ticketService)
        {
            _ticketService = ticketService;
        }

        // GET /api/Tickets?status=&assetId=&userId=&priority=
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Ticket>>> GetTickets(
            [FromQuery] string? status = null,
            [FromQuery] Guid? assetId = null,
            [FromQuery] Guid? userId = null,
            [FromQuery] string? priority = null) // NEW
        {
            try
            {
                var tickets = await _ticketService.GetTicketsAsync(status, assetId, userId, priority);
                return Ok(tickets);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Ticket>> GetTicket(Guid id)
        {
            try
            {
                var ticket = await _ticketService.GetTicketByIdAsync(id);
                if (ticket == null) return NotFound();
                return Ok(ticket);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpPost]
        public async Task<ActionResult<Ticket>> CreateTicket([FromBody] TicketDto dto)
        {
            try
            {
                if (!ModelState.IsValid) return BadRequest(ModelState);
                var created = await _ticketService.CreateTicketAsync(dto);
                return CreatedAtAction(nameof(GetTicket), new { id = created.TicketID }, created);
            }
            catch (ArgumentException ex) { return BadRequest(ex.Message); }
            catch (Exception ex)         { return StatusCode(500, $"Internal server error: {ex.Message}"); }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<Ticket>> UpdateTicket(Guid id, [FromBody] TicketDto dto)
        {
            try
            {
                if (!ModelState.IsValid) return BadRequest(ModelState);
                var updated = await _ticketService.UpdateTicketAsync(id, dto);
                if (updated == null) return NotFound();
                return Ok(updated);
            }
            catch (ArgumentException ex) { return BadRequest(ex.Message); }
            catch (Exception ex)         { return StatusCode(500, $"Internal server error: {ex.Message}"); }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteTicket(Guid id)
        {
            try
            {
                var result = await _ticketService.DeleteTicketAsync(id);
                if (!result) return NotFound();
                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpPost("{id}/close")]
public async Task<ActionResult<Ticket>> Close(Guid id)
{
    try
    {
        var t = await _ticketService.CloseTicketAsync(id);
        if (t == null) return NotFound();
        return Ok(t);
    }
    catch (Exception ex)
    {
        return StatusCode(500, $"Internal server error: {ex.Message}");
    }
}

    }
}
