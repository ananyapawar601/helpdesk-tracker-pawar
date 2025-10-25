using HelpDesk.Api.Models;
using HelpDesk.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Services
{
    public class TicketService : ITicketService
    {
        private readonly AppDbContext _context;
        public TicketService(AppDbContext context) => _context = context;

        // ---------- helpers ----------
        private static bool IsProvided(Guid? id) => id.HasValue && id.Value != Guid.Empty;
        private static bool IsProvided(Guid id)  => id != Guid.Empty;

        private static Guid EnsureProvided(Guid? id, string name)
        {
            if (!id.HasValue || id.Value == Guid.Empty)
                throw new ArgumentException($"{name} is required");
            return id.Value;
        }

        private static Guid EnsureProvided(Guid id, string name)
        {
            if (id == Guid.Empty)
                throw new ArgumentException($"{name} is required");
            return id;
        }

        // ---------- queries ----------
        public async Task<IEnumerable<Ticket>> GetTicketsAsync(
            string? status = null,
            Guid? assetId = null,
            Guid? userId = null,
            string? priority = null)
        {
            var q = _context.Tickets
                            .Include(t => t.User)
                            .Include(t => t.Asset)
                            .AsNoTracking()
                            .AsQueryable();

            if (!string.IsNullOrWhiteSpace(status))
                q = q.Where(t => t.Status == status);

            if (!string.IsNullOrWhiteSpace(priority))
                q = q.Where(t => t.Priority == priority);

            if (assetId.HasValue)
                q = q.Where(t => t.AssetID == assetId.Value);

            if (userId.HasValue)
                q = q.Where(t => t.UserID == userId.Value);

            return await q.OrderByDescending(t => t.CreatedDate).ToListAsync();
        }

        public async Task<Ticket?> GetTicketByIdAsync(Guid id) =>
            await _context.Tickets
                          .Include(t => t.User)
                          .Include(t => t.Asset)
                          .AsNoTracking()
                          .FirstOrDefaultAsync(t => t.TicketID == id);

        // ---------- commands ----------
        public async Task<Ticket> CreateTicketAsync(TicketDto dto)
        {
            // Accept both Guid and Guid? dto shapes:
            // use overloading to normalize with the right EnsureProvided
            Guid userId, assetId;

            try
            {
                // try nullable path first (works if properties are Guid?)
                userId  = EnsureProvided((Guid?)dto.UserID,  "UserID");
                assetId = EnsureProvided((Guid?)dto.AssetID, "AssetID");
            }
            catch
            {
                // fallback if properties are non-nullable Guid
                userId  = EnsureProvided((Guid)dto.UserID!,  "UserID");
                assetId = EnsureProvided((Guid)dto.AssetID!, "AssetID");
            }

            var userExists  = await _context.Users.AnyAsync(u => u.UserID  == userId);
            var assetExists = await _context.Assets.AnyAsync(a => a.AssetID == assetId);
            if (!userExists)  throw new ArgumentException($"User {userId} not found");
            if (!assetExists) throw new ArgumentException($"Asset {assetId} not found");

            var ticket = new Ticket
            {
                TicketID        = Guid.NewGuid(),
                UserID          = userId,
                AssetID         = assetId,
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
            var t = await _context.Tickets.FirstOrDefaultAsync(x => x.TicketID == id);
            if (t == null) return null;

            // Update User if provided
            try
            {
                if (IsProvided((Guid?)dto.UserID))
                {
                    var newUserId = ((Guid?)dto.UserID)!.Value;
                    var exists = await _context.Users.AnyAsync(u => u.UserID == newUserId);
                    if (!exists) throw new ArgumentException($"User {newUserId} not found");
                    t.UserID = newUserId;
                }
            }
            catch
            {
                if (IsProvided((Guid)dto.UserID!))
                {
                    var newUserId = (Guid)dto.UserID!;
                    var exists = await _context.Users.AnyAsync(u => u.UserID == newUserId);
                    if (!exists) throw new ArgumentException($"User {newUserId} not found");
                    t.UserID = newUserId;
                }
            }

            // Update Asset if provided
            try
            {
                if (IsProvided((Guid?)dto.AssetID))
                {
                    var newAssetId = ((Guid?)dto.AssetID)!.Value;
                    var exists = await _context.Assets.AnyAsync(a => a.AssetID == newAssetId);
                    if (!exists) throw new ArgumentException($"Asset {newAssetId} not found");
                    t.AssetID = newAssetId;
                }
            }
            catch
            {
                if (IsProvided((Guid)dto.AssetID!))
                {
                    var newAssetId = (Guid)dto.AssetID!;
                    var exists = await _context.Assets.AnyAsync(a => a.AssetID == newAssetId);
                    if (!exists) throw new ArgumentException($"Asset {newAssetId} not found");
                    t.AssetID = newAssetId;
                }
            }

            // Always update these
            t.Title           = dto.Title;
            t.Description     = dto.Description ?? "";
            t.Priority        = dto.Priority;
            t.Status          = dto.Status;
            t.LastUpdatedDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            await _context.Entry(t).Reference(x => x.User).LoadAsync();
            await _context.Entry(t).Reference(x => x.Asset).LoadAsync();
            return t;
        }

        public async Task<bool> DeleteTicketAsync(Guid id)
        {
            var t = await _context.Tickets.FindAsync(id);
            if (t == null) return false;
            _context.Tickets.Remove(t);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<Ticket?> CloseTicketAsync(Guid id)
        {
            var t = await _context.Tickets.FirstOrDefaultAsync(x => x.TicketID == id);
            if (t == null) return null;
            if (t.Status == "Closed") return t;

            t.Status = "Closed";
            t.LastUpdatedDate = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _context.Entry(t).Reference(x => x.User).LoadAsync();
            await _context.Entry(t).Reference(x => x.Asset).LoadAsync();
            return t;
        }
    }
}
