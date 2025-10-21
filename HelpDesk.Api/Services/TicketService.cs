using HelpDesk.Api.Models;
using HelpDesk.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Services
{
    public class TicketService : ITicketService
    {
        private readonly AppDbContext _context;
        public TicketService(AppDbContext context) => _context = context;

        public async Task<IEnumerable<Ticket>> GetTicketsAsync(string? status = null, Guid? assetId = null, Guid? userId = null)
        {
            var q = _context.Tickets.Include(t => t.User).Include(t => t.Asset).AsQueryable();
            if (!string.IsNullOrEmpty(status)) q = q.Where(t => t.Status == status);
            if (assetId.HasValue)            q = q.Where(t => t.AssetID == assetId.Value);
            if (userId.HasValue)             q = q.Where(t => t.UserID  == userId.Value);
            return await q.ToListAsync();
        }

        public async Task<Ticket?> GetTicketByIdAsync(Guid id) =>
            await _context.Tickets.Include(t => t.User).Include(t => t.Asset)
                                  .FirstOrDefaultAsync(t => t.TicketID == id);

        public async Task<Ticket> CreateTicketAsync(TicketDto dto)
        {
            if (!dto.UserID.HasValue)  throw new ArgumentException("UserID is required");
            if (!dto.AssetID.HasValue) throw new ArgumentException("AssetID is required");

            var userExists  = await _context.Users.AnyAsync(u => u.UserID  == dto.UserID);
            var assetExists = await _context.Assets.AnyAsync(a => a.AssetID == dto.AssetID);
            if (!userExists)  throw new ArgumentException($"User {dto.UserID} not found");
            if (!assetExists) throw new ArgumentException($"Asset {dto.AssetID} not found");

            var ticket = new Ticket
            {
                TicketID        = Guid.NewGuid(),
                UserID          = dto.UserID.Value,
                AssetID         = dto.AssetID.Value,
                Title           = dto.Title,
                Description     = dto.Description ?? "",
                Priority        = dto.Priority,
                Status          = dto.Status,
                CreatedDate     = DateTime.UtcNow,
                LastUpdatedDate = DateTime.UtcNow
            };

            _context.Tickets.Add(ticket);
            await _context.SaveChangesAsync();

            await _context.Entry(ticket).Reference(t => t.User).LoadAsync();
            await _context.Entry(ticket).Reference(t => t.Asset).LoadAsync();
            return ticket;
        }

        public async Task<Ticket?> UpdateTicketAsync(Guid id, TicketDto dto)
        {
            var existing = await _context.Tickets.FirstOrDefaultAsync(t => t.TicketID == id);
            if (existing == null) return null;

            if (dto.UserID.HasValue)
            {
                var userExists = await _context.Users.AnyAsync(u => u.UserID == dto.UserID);
                if (!userExists) throw new ArgumentException($"User {dto.UserID} not found");
                existing.UserID = dto.UserID.Value;
            }

            if (dto.AssetID.HasValue)
            {
                var assetExists = await _context.Assets.AnyAsync(a => a.AssetID == dto.AssetID);
                if (!assetExists) throw new ArgumentException($"Asset {dto.AssetID} not found");
                existing.AssetID = dto.AssetID.Value;
            }

            existing.Title           = dto.Title;
            existing.Description     = dto.Description ?? "";
            existing.Priority        = dto.Priority;
            existing.Status          = dto.Status;
            existing.LastUpdatedDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            await _context.Entry(existing).Reference(t => t.User).LoadAsync();
            await _context.Entry(existing).Reference(t => t.Asset).LoadAsync();
            return existing;
        }

        public async Task<bool> DeleteTicketAsync(Guid id)
        {
            var t = await _context.Tickets.FindAsync(id);
            if (t == null) return false;
            _context.Tickets.Remove(t);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
