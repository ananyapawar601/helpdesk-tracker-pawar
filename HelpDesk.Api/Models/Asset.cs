using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.Models
{
    public class Asset
    {
        [Key] public Guid AssetID { get; set; }
        public string AssetType { get; set; } = "";
        public string AssetName { get; set; } = "";
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;

        // NEW: navigation so AppDbContext can call a => a.Tickets
        public ICollection<Ticket> Tickets { get; set; } = new List<Ticket>();
    }
}
