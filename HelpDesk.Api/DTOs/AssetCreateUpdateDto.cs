using System.ComponentModel.DataAnnotations;


namespace HelpDesk.Api.Contracts
{
    public class AssetCreateUpdateDto
    {
        public string AssetName { get; set; } = default!;
        public string AssetType { get; set; } = default!;
        public string? Status { get; set; } = "Active";


    }
}
