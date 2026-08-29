using Microsoft.AspNetCore.Mvc;
using SmartQueue.Data;
using SmartQueue.DTOs;
using SmartQueue.Models;

namespace SmartQueue.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PatientsController : ControllerBase
{
    private readonly AppDbContext _context;

    public PatientsController(AppDbContext context)
    {
        _context = context;
    }


    [HttpPost]
    public async Task<IActionResult> CreatePatient(CreatePatientDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
            return BadRequest("Patient name is required.");

        if (string.IsNullOrWhiteSpace(dto.Phone))
            return BadRequest("Phone number is required.");

        var patient = new Patient
        {
            Name = dto.Name,
            Phone = dto.Phone,
            DateOfBirth = dto.DateOfBirth,
            Gender = dto.Gender,
            Address = dto.Address,
            CreatedAt = DateTime.UtcNow
        };

        _context.Patients.Add(patient);

        await _context.SaveChangesAsync();

        var response = new PatientResponseDto
        {
            Id = patient.Id,
            Name = patient.Name,
            Phone = patient.Phone,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender,
            Address = patient.Address,
            CreatedAt = patient.CreatedAt
        };

        return CreatedAtAction(
            nameof(GetPatient),
            new { id = patient.Id },
            response
        );
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetPatient(int id)
    {
        var patient = await _context.Patients.FindAsync(id);

        if (patient == null)
            return NotFound();

        return Ok(new PatientResponseDto
        {
            Id = patient.Id,
            Name = patient.Name,
            Phone = patient.Phone,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender,
            Address = patient.Address,
            CreatedAt = patient.CreatedAt
        });
    }
}
