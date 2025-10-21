using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.Models
{
    public class Asset
    {
        [Key]
        public Guid AssetID { get; set; }
        
        [Required]
        [MaxLength(50)]
        public string AssetType { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(200)]
        public string AssetName { get; set; } = string.Empty;
        
        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;
        
        public ICollection<Ticket> Tickets { get; set; } = new List<Ticket>();
    }
}