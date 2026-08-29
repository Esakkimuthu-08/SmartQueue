namespace SmartQueue.Models;

public class Department
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;

    public ICollection<PatientJourney> Journeys { get; set; } = new List<PatientJourney>();
    public ICollection<Bottleneck> Bottlenecks { get; set; } = new List<Bottleneck>();
}