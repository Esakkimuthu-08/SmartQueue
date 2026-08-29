using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartQueue.Data;
using SmartQueue.Models;

namespace SmartQueue.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TokensController : ControllerBase
{
    private readonly AppDbContext _context;

    public TokensController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<IActionResult> CreateToken(int patientId)
    {
        var patientExists = await _context.Patients
            .AnyAsync(x => x.Id == patientId);

        if (!patientExists)
            return NotFound("Patient not found.");

        var todayCount = await _context.Tokens
            .CountAsync(x => x.CreatedAt.Date == DateTime.UtcNow.Date);

        var token = new Token
        {
            PatientId = patientId,
            TokenNumber = $"A{todayCount + 1:D3}",
            Status = "Waiting"
        };

        _context.Tokens.Add(token);
        await _context.SaveChangesAsync();

        return Ok(token);
    }
}