using HelpDesk.Api.Models;

namespace HelpDesk.Api.Services
{
    public interface ITicketService
    {
        Task<IEnumerable<Ticket>> GetTicketsAsync(
            string? status = null,
            Guid? assetId = null,
            Guid? userId = null,
            string? priority = null); // ← NEW

        Task<Ticket?> GetTicketByIdAsync(Guid id);
        Task<Ticket> CreateTicketAsync(TicketDto dto);
        Task<Ticket?> UpdateTicketAsync(Guid id, TicketDto dto);
        Task<bool> DeleteTicketAsync(Guid id);
        Task<Ticket?> CloseTicketAsync(Guid id);

    }
}
