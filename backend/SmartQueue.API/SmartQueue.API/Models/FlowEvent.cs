namespace SmartQueue.Models;

public class FlowEvent
{
    public int Id { get; set; }

    public int PatientJourneyId { get; set; }
    public PatientJourney PatientJourney { get; set; } = null!;

    public string EventType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}