using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.Models
{
    public class TicketDto
    {
        public Guid TicketID { get; set; }
    public Guid UserID { get; set; }
    public Guid AssetID { get; set; }
    public string Title { get; set; } = "";
    public string? Description { get; set; }
    public string Priority { get; set; } = "Medium";
    public string Status { get; set; } = "Open";
    public DateTime CreatedDate { get; set; }
    public DateTime LastUpdatedDate { get; set; }

    public User? User { get; set; }
    public Asset? Asset { get; set; }
    }
}
