namespace SmartQueue.API.DTOs;

public class CreateQueueResponse
{
    public string TokenNumber { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;

    public PatientDto Patient { get; set; } = new();
    public DoctorDto Doctor { get; set; } = new();
    public DepartmentDto Department { get; set; } = new();
}

public class PatientDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Age { get; set; }
    public string Phone { get; set; } = string.Empty;
}

public class DoctorDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string RoomNumber { get; set; } = string.Empty;
}

public class DepartmentDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public class QueueEntryDto
{
    public int Id { get; set; }
    public string TokenNumber { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public int Age { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class QueueStatusResponse
{
    public int Id { get; set; }
    public string TokenNumber { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string DoctorName { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public string RoomNumber { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? CurrentServingToken { get; set; }
    public int PeopleAhead { get; set; }
}
