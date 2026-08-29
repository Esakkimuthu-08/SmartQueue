namespace SmartQueue.DTOs;


public class PatientResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string? Address { get; set; }
    public DateTime CreatedAt { get; set; }
}


public class DepartmentResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}


public class DoctorResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Specialization { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool IsAvailable { get; set; }
    public DepartmentResponseDto? Department { get; set; }
}


public class FlowEventResponseDto
{
    public int Id { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
}


public class JourneyResponseDto
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    public int DepartmentId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime EnteredAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class JourneyDetailResponseDto
{
    public int Id { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime EnteredAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public PatientResponseDto? Patient { get; set; }
    public DepartmentResponseDto? Department { get; set; }
    public List<FlowEventResponseDto> FlowEvents { get; set; } = new();
}
