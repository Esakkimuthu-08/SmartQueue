using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartQueue.Data;
using SmartQueue.DTOs;
using SmartQueue.Models;
using SmartQueue.Services;

namespace SmartQueue.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JourneyController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PatientFlowService _flowService;

    public JourneyController(
        AppDbContext context,
        PatientFlowService flowService)
    {
        _context = context;
        _flowService = flowService;
    }

    [HttpPost("start")]
    public async Task<IActionResult> StartJourney(
        int patientId,
        int departmentId)
    {
        var journey = new PatientJourney
        {
            PatientId = patientId,
            DepartmentId = departmentId,
            Status = "Waiting",
            EnteredAt = DateTime.UtcNow
        };

        _context.PatientJourneys.Add(journey);

        await _context.SaveChangesAsync();

        await AddEvent(
            journey.Id,
            "ARRIVED",
            "Patient entered department");

        await _flowService.DetectBottlenecksAsync();

        return Ok(new JourneyResponseDto
        {
            Id = journey.Id,
            PatientId = journey.PatientId,
            DepartmentId = journey.DepartmentId,
            Status = journey.Status,
            EnteredAt = journey.EnteredAt,
            CompletedAt = journey.CompletedAt
        });
    }

    [HttpPost("{journeyId}/event")]
    public async Task<IActionResult> AddJourneyEvent(
        int journeyId,
        string eventType,
        string description)
    {
        var journey = await _context.PatientJourneys
            .FindAsync(journeyId);

        if (journey == null)
            return NotFound("Journey not found.");

        await AddEvent(
            journeyId,
            eventType,
            description);

        if (eventType == "COMPLETED")
        {
            journey.Status = "Completed";
            journey.CompletedAt = DateTime.UtcNow;
        }
        else if (eventType == "IN_PROGRESS")
        {
            journey.Status = "In Progress";
        }

        await _context.SaveChangesAsync();

        await _flowService.DetectBottlenecksAsync();

        return Ok(new JourneyResponseDto
        {
            Id = journey.Id,
            PatientId = journey.PatientId,
            DepartmentId = journey.DepartmentId,
            Status = journey.Status,
            EnteredAt = journey.EnteredAt,
            CompletedAt = journey.CompletedAt
        });
    }

    [HttpGet("{journeyId}")]
    public async Task<IActionResult> GetJourney(int journeyId)
    {
        var journey = await _context.PatientJourneys
            .Include(x => x.Patient)
            .Include(x => x.Department)
            .Include(x => x.FlowEvents)
            .FirstOrDefaultAsync(x => x.Id == journeyId);

        if (journey == null)
            return NotFound();

        return Ok(new JourneyDetailResponseDto
        {
            Id = journey.Id,
            Status = journey.Status,
            EnteredAt = journey.EnteredAt,
            CompletedAt = journey.CompletedAt,
            Patient = journey.Patient == null ? null : new PatientResponseDto
            {
                Id = journey.Patient.Id,
                Name = journey.Patient.Name,
                Phone = journey.Patient.Phone,
                DateOfBirth = journey.Patient.DateOfBirth,
                Gender = journey.Patient.Gender,
                Address = journey.Patient.Address,
                CreatedAt = journey.Patient.CreatedAt
            },
            Department = journey.Department == null ? null : new DepartmentResponseDto
            {
                Id = journey.Department.Id,
                Name = journey.Department.Name
            },
            FlowEvents = journey.FlowEvents.Select(e => new FlowEventResponseDto
            {
                Id = e.Id,
                EventType = e.EventType,
                Description = e.Description,
                Timestamp = e.Timestamp
            }).ToList()
        });
    }

    private async Task AddEvent(
        int journeyId,
        string eventType,
        string description)
    {
        _context.FlowEvents.Add(new FlowEvent
        {
            PatientJourneyId = journeyId,
            EventType = eventType,
            Description = description,
            Timestamp = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();
    }
}