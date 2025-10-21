using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.Models
{
    public class User
    {
        [Key]
        public Guid UserID { get; set; }
        
        [Required]
        [MaxLength(200)]
        public string FullName { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(200)]
        public string Email { get; set; } = string.Empty;
        
        public ICollection<Ticket> Tickets { get; set; } = new List<Ticket>();
    }
}