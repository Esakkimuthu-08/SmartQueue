namespace SmartQueue.Models;

public class Bottleneck
{
    public int Id { get; set; }

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public string Reason { get; set; } = string.Empty;

    public int PatientCount { get; set; }
    public int AverageWaitMinutes { get; set; }

    public string Severity { get; set; } = "Warning";
    public string Status { get; set; } = "Active";

    public string RecommendedAction { get; set; } = string.Empty;

    public DateTime DetectedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }
}