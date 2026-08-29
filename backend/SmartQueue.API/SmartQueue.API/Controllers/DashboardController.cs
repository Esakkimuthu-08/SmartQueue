using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartQueue.Data;
using SmartQueue.Models;
using SmartQueue.Services;

namespace SmartQueue.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PatientFlowService _flowService;

    public DashboardController(
        AppDbContext context,
        PatientFlowService flowService)
    {
        _context = context;
        _flowService = flowService;
    }

    [HttpGet("bottlenecks")]
    public async Task<IActionResult> GetBottlenecks()
    {
        await _flowService.DetectBottlenecksAsync();

        var bottlenecks = await _context.Bottlenecks
            .Include(x => x.Department)
            .Where(x => x.Status == "Active")
            .OrderByDescending(x => x.Severity == "Critical")
            .ThenByDescending(x => x.PatientCount)
            .Select(x => new
            {
                x.Id,
                Department = x.Department.Name,
                x.PatientCount,
                x.AverageWaitMinutes,
                x.Severity,
                x.Reason,
                x.RecommendedAction,
                x.DetectedAt
            })
            .ToListAsync();

        return Ok(bottlenecks);
    }

    [HttpGet("flow")]
    public async Task<IActionResult> GetFlow()
    {
        var result = await _context.Departments
            .Select(d => new
            {
                Department = d.Name,

                WaitingPatients = _context.PatientJourneys
                    .Count(j =>
                        j.DepartmentId == d.Id &&
                        j.Status == "Waiting"),

                InProgress = _context.PatientJourneys
                    .Count(j =>
                        j.DepartmentId == d.Id &&
                        j.Status == "In Progress")
            })
            .ToListAsync();

        return Ok(result);
    }
    [HttpPost("bottlenecks/{id}/resolve")]
    public async Task<IActionResult> ResolveBottleneck(int id)
    {
        var bottleneck = await _context.Bottlenecks
            .FirstOrDefaultAsync(x =>
                x.Id == id &&
                x.Status == "Active");

        if (bottleneck == null)
            return NotFound("Active bottleneck not found.");

        
        var patientsToProcess = await _context.PatientJourneys
            .Where(x =>
                x.DepartmentId == bottleneck.DepartmentId &&
                x.Status == "Waiting")
            .OrderBy(x => x.EnteredAt)
            .Take(5)
            .ToListAsync();

        foreach (var journey in patientsToProcess)
        {
            journey.Status = "In Progress";

            _context.FlowEvents.Add(new FlowEvent
            {
                PatientJourneyId = journey.Id,
                EventType = "IN_PROGRESS",
                Description = "Patient assigned after bottleneck resolution",
                Timestamp = DateTime.UtcNow
            });
        }

        bottleneck.Status = "Resolved";
        bottleneck.ResolvedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Bottleneck resolved successfully.",
            bottleneckId = id,
            patientsMovedToInProgress = patientsToProcess.Count,
            remainingWaitingPatients = await _context.PatientJourneys.CountAsync(x =>
                x.DepartmentId == bottleneck.DepartmentId &&
                x.Status == "Waiting"),
            resolvedAt = bottleneck.ResolvedAt
        });
    }


}