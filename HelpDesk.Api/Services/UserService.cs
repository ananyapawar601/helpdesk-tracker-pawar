using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _ctx;
        public UserService(AppDbContext ctx) => _ctx = ctx;

        public async Task<IEnumerable<User>> GetUsersAsync(string? q = null)
        {
            var query = _ctx.Users.AsQueryable();
            if (!string.IsNullOrWhiteSpace(q))
            {
                q = q.ToLower().Trim();
                query = query.Where(u =>
                    u.FullName.ToLower().Contains(q) ||
                    u.Email.ToLower().Contains(q) ||
                    u.UserID.ToString().ToLower().Contains(q));
            }
            return await query.OrderBy(u => u.FullName).ToListAsync();
        }

        public async Task<User?> GetUserByIdAsync(Guid id) =>
            await _ctx.Users.FirstOrDefaultAsync(u => u.UserID == id);

        public async Task<bool> EmailExistsAsync(string email, Guid? ignoreId = null)
        {
            var q = _ctx.Users.Where(u => u.Email == email);
            if (ignoreId.HasValue) q = q.Where(u => u.UserID != ignoreId.Value);
            return await q.AnyAsync();
        }

        public async Task<User> CreateUserAsync(UserDto dto)
        {
            if (await EmailExistsAsync(dto.Email))
                throw new ArgumentException("Email already exists.");

            var user = new User
            {
                UserID = Guid.NewGuid(),
                FullName = dto.FullName,
                Email = dto.Email
            };

            _ctx.Users.Add(user);
            await _ctx.SaveChangesAsync();
            return user;
        }

        public async Task<User?> UpdateUserAsync(Guid id, UserDto dto)
        {
            var existing = await _ctx.Users.FirstOrDefaultAsync(u => u.UserID == id);
            if (existing == null) return null;

            if (await EmailExistsAsync(dto.Email, id))
                throw new ArgumentException("Email already exists.");

            existing.FullName = dto.FullName;
            existing.Email = dto.Email;
            await _ctx.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> DeleteUserAsync(Guid id)
        {
            var hasTickets = await _ctx.Tickets.AnyAsync(t => t.UserID == id);
            if (hasTickets) throw new InvalidOperationException("Cannot delete a user who has tickets.");

            var u = await _ctx.Users.FindAsync(id);
            if (u == null) return false;

            _ctx.Users.Remove(u);
            await _ctx.SaveChangesAsync();
            return true;
        }
    }
}
