using System.ComponentModel.DataAnnotations;


namespace HelpDesk.Api.Models
{
    public class AssetCreateUpdateDto
    {
        public string AssetType { get; set; } = "";
        public string AssetName { get; set; } = "";
        public string? Description { get; set; }
        public bool? IsActive { get; set; }   // optional on update
    }
}

