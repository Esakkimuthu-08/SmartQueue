namespace SmartQueue.API.DTOs;

public class CreateQueueRequest
{
    public string PatientName { get; set; } = string.Empty;
    public int Age { get; set; }
    public string Phone { get; set; } = string.Empty;
    public int DoctorId { get; set; }
}
