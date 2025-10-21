using HelpDesk.Api.Models;

namespace HelpDesk.Api.Services
{
    public interface IUserService
    {
        Task<IEnumerable<User>> GetUsersAsync(string? q = null);
        Task<User?> GetUserByIdAsync(Guid id);
        Task<User> CreateUserAsync(UserDto dto);
        Task<User?> UpdateUserAsync(Guid id, UserDto dto);
        Task<bool> DeleteUserAsync(Guid id);
        Task<bool> EmailExistsAsync(string email, Guid? ignoreId = null);
    }
}
