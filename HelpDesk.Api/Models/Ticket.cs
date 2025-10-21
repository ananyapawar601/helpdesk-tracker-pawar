using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HelpDesk.Api.Models
{
    public class Ticket
    {
        [Key]
        public Guid TicketID { get; set; }
        
        [Required]
        public Guid UserID { get; set; }
        
        [Required]
        public Guid AssetID { get; set; }
        
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;
        
        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(20)]
        public string Priority { get; set; } = "Medium";
        
        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Open";
        
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        
        public DateTime LastUpdatedDate { get; set; } = DateTime.UtcNow;
        
        [ForeignKey("UserID")]
        public User User { get; set; } = null!;
        
        [ForeignKey("AssetID")]
        public Asset Asset { get; set; } = null!;
    }
}