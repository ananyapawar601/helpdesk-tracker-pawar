using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.Models
{
    public class TicketDto
    {
        public Guid? UserID { get; set; }
        public Guid? AssetID { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string? Description { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string Priority { get; set; } = "Medium";

        [Required, MaxLength(50)]
        public string Status { get; set; } = "Open";
    }
}
