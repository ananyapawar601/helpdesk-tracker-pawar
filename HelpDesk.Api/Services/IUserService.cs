using HelpDesk.Api.Models;

namespace HelpDesk.Api.Services
{
    public interface IUserService
    {
        Task<IEnumerable<User>> GetUsersAsync();
        Task<User?> GetUserAsync(Guid id);
        Task<User> CreateUserAsync(UserDto dto);
        Task<User?> UpdateUserAsync(Guid id, UserDto dto);
        Task<bool> DeleteUserAsync(Guid id);

        Task<User?> DeactivateAsync(Guid id);
    }
}
