using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.Models
{
    public class UserDto
    {
        [Required, MaxLength(200)]
        public string FullName { get; set; } = string.Empty;

        [Required, MaxLength(200), EmailAddress]
        public string Email { get; set; } = string.Empty;

                public bool? IsActive { get; set; }

    }
}
