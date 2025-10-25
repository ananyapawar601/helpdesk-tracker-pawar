using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;
        public UserService(AppDbContext context) => _context = context;

        public async Task<IEnumerable<User>> GetUsersAsync() =>
            await _context.Users.AsNoTracking().ToListAsync();

        public async Task<User?> GetUserAsync(Guid id) =>
            await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserID == id);

        public async Task<User> CreateUserAsync(UserDto dto)
        {
            var u = new User
            {
                UserID = Guid.NewGuid(),
                FullName = dto.FullName,
                Email = dto.Email,
                IsActive = dto.IsActive ?? true
            };
            _context.Users.Add(u);
            await _context.SaveChangesAsync();
            return u;
        }

        public async Task<User?> UpdateUserAsync(Guid id, UserDto dto)
        {
            var u = await _context.Users.FirstOrDefaultAsync(x => x.UserID == id);
            if (u == null) return null;

            u.FullName = dto.FullName;
            u.Email = dto.Email;
            if (dto.IsActive.HasValue) u.IsActive = dto.IsActive.Value;

            await _context.SaveChangesAsync();
            return u;
        }

        public async Task<bool> DeleteUserAsync(Guid id)
        {
            var u = await _context.Users.FindAsync(id);
            if (u == null) return false;
            _context.Users.Remove(u);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<User?> DeactivateAsync(Guid id)
        {
            var u = await _context.Users.FirstOrDefaultAsync(x => x.UserID == id);
            if (u == null) return null;
            if (!u.IsActive) return u;

            u.IsActive = false;
            await _context.SaveChangesAsync();
            return u;
        }
    }
}
