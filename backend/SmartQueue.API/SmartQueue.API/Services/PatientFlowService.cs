using Microsoft.EntityFrameworkCore;
using SmartQueue.Data;
using SmartQueue.Models;

namespace SmartQueue.Services;

public class PatientFlowService
{
    private readonly AppDbContext _context;

    public PatientFlowService(AppDbContext context)
    {
        _context = context;
    }

    public async Task DetectBottlenecksAsync()
    {
        var departments = await _context.Departments.ToListAsync();

        foreach (var department in departments)
        {
            var waitingJourneys = await _context.PatientJourneys
                .Where(x =>
                    x.DepartmentId == department.Id &&
                    x.Status == "Waiting")
                .ToListAsync();

            var patientCount = waitingJourneys.Count;

            if (patientCount < 10)
                continue;

            var now = DateTime.UtcNow;

            var averageWait = patientCount == 0
                ? 0
                : (int)waitingJourneys
                    .Average(x => (now - x.EnteredAt).TotalMinutes);

            if (averageWait < 20)
                continue;

            var severity =
                patientCount > 20 || averageWait > 40
                    ? "Critical"
                    : "Warning";

            var action =
                patientCount > 20
                    ? "Assign additional staff or redirect eligible patients"
                    : "Monitor department and assign additional staff if available";

            var existing = await _context.Bottlenecks
                .FirstOrDefaultAsync(x =>
                    x.DepartmentId == department.Id &&
                    x.Status == "Active");

            if (existing == null)
            {
                _context.Bottlenecks.Add(new Bottleneck
                {
                    DepartmentId = department.Id,
                    Reason = "High patient load",
                    PatientCount = patientCount,
                    AverageWaitMinutes = averageWait,
                    Severity = severity,
                    Status = "Active",
                    RecommendedAction = action
                });
            }
            else
            {
                existing.PatientCount = patientCount;
                existing.AverageWaitMinutes = averageWait;
                existing.Severity = severity;
                existing.RecommendedAction = action;
            }
        }

        await _context.SaveChangesAsync();
    }
}