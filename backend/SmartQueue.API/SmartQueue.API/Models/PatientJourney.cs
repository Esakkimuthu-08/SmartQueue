namespace SmartQueue.Models;

public class PatientJourney
{
    public int Id { get; set; }

    public int PatientId { get; set; }
    public Patient Patient { get; set; } = null!;

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public string Status { get; set; } = "Waiting";

    public DateTime EnteredAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }

    public ICollection<FlowEvent> FlowEvents { get; set; } = new List<FlowEvent>();
}